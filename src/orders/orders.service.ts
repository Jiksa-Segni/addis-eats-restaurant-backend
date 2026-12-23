import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { StoreService, Order } from '../common/store.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto';
import { OrdersGateway } from './orders.gateway';

const areas = new Set(['bole', 'kazanchis', 'megenagna', 'gerji', 'old-airport', 'piassa', 'summit']);

@Injectable()
export class OrdersService {
  constructor(private readonly store: StoreService, private readonly gateway: OrdersGateway) {}

  create(dto: CreateOrderDto, user: { name: string; phone: string }) {
    if (!areas.has(dto.area)) throw new BadRequestException('Unknown delivery area.');
    if (!dto.items?.length) throw new BadRequestException('At least one item is required.');
    const items = dto.items.map((item) => {
      const dish = this.store.db.dishes.find((entry) => entry.id === item.id);
      if (!dish) throw new BadRequestException(`Dish "${item.id}" is not on the menu.`);
      return { id: dish.id, name: dish.name, price: dish.price, image: dish.image, qty: item.qty };
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const deliveryFee = this.store.areaFee(dto.area, subtotal);
    const now = new Date().toISOString();
    const highest = this.store.db.orders.map((order) => Number(order.id.replace(/[^0-9]/g, ''))).sort((a, b) => b - a)[0] || 1040;
    const order: Order = { id: `AE-${highest + 1}`, customer: { name: user.name, phone: user.phone }, area: dto.area, items, instructions: dto.instructions?.trim() || '', status: 'pending', subtotal, deliveryFee, total: subtotal + deliveryFee, createdAt: now, updatedAt: now };
    this.store.db.orders.unshift(order);
    this.notify(order.customer.phone, 'Order placed', `${order.id} · ETB ${order.total} — we'll notify you at every step.`, 'info', order.id);
    this.store.save();
    this.gateway.emitOrderUpdate(order);
    return order;
  }

  mine(phone: string) { return this.store.db.orders.filter((order) => order.customer.phone === phone).sort((a, b) => b.createdAt.localeCompare(a.createdAt)); }

  all(status?: string, area?: string) {
    let orders = [...this.store.db.orders];
    if (status) orders = orders.filter((order) => order.status === status);
    if (area) orders = orders.filter((order) => order.area === area);
    return orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  findOne(id: string, user: { role: 'admin' | 'customer'; phone?: string }) {
    const order = this.store.db.orders.find((entry) => entry.id === id);
    if (!order) throw new NotFoundException('Order not found.');
    if (user.role !== 'admin' && order.customer.phone !== user.phone) throw new ForbiddenException('You cannot view this order.');
    return order;
  }

  updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = this.store.db.orders.find((entry) => entry.id === id);
    if (!order) throw new NotFoundException('Order not found.');
    const changed = order.status !== dto.status;
    order.status = dto.status;
    order.updatedAt = new Date().toISOString();
    if (changed) this.notify(order.customer.phone, `Order ${dto.status}`, `${order.id} is now ${dto.status}.`, 'success', order.id);
    this.store.save();
    this.gateway.emitOrderUpdate(order);
    return { ...order, changed };
  }

  remove(id: string) {
    if (!this.store.db.orders.some((order) => order.id === id)) throw new NotFoundException('Order not found.');
    this.store.db.orders = this.store.db.orders.filter((order) => order.id !== id);
    this.store.db.notifications = this.store.db.notifications.filter((entry) => entry.orderId !== id);
    this.store.save();
  }

  stats() {
    const orders = this.store.db.orders;
    const revenue = orders.reduce((sum, order) => sum + order.total, 0);
    const deliveredRevenue = orders.filter((order) => order.status === 'delivered').reduce((sum, order) => sum + order.total, 0);
    const byStatus = Object.fromEntries(['pending', 'preparing', 'delivering', 'delivered'].map((status) => [status, orders.filter((order) => order.status === status).length])) as Record<string, number>;
    const dishMap = new Map<string, { id: string; name: string; qty: number; revenue: number }>();
    orders.forEach((order) => order.items.forEach((item) => {
      const current = dishMap.get(item.id) || { id: item.id, name: item.name, qty: 0, revenue: 0 };
      current.qty += item.qty;
      current.revenue += item.price * item.qty;
      dishMap.set(item.id, current);
    }));
    return { totalOrders: orders.length, totalRevenue: revenue, deliveredRevenue, averageOrderValue: orders.length ? Math.round(revenue / orders.length) : 0, byStatus, topDishes: [...dishMap.values()].sort((a, b) => b.qty - a.qty).slice(0, 5) };
  }

  private notify(customerPhone: string, title: string, message: string, tone: string, orderId: string) {
    this.store.db.notifications.push({ id: randomUUID(), customerPhone, title, message, tone, orderId, href: '/orders', read: false, createdAt: new Date().toISOString() });
  }
}
