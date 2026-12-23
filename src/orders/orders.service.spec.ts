import { StoreService, Dish, Order } from '../common/store.service';
import { OrdersGateway } from './orders.gateway';
import { OrdersService } from './orders.service';

describe('OrdersService', () => {
  const dish: Dish = { id: 'test-dish', name: 'Test Dish', description: 'Test', category: 'ethiopian', price: 500, image: '/test.jpg' };
  let store: StoreService;
  let gateway: { emitOrderUpdate: jest.Mock };
  let service: OrdersService;

  beforeEach(() => {
    store = new StoreService();
    store.db.dishes = [dish];
    store.db.orders = [];
    store.db.notifications = [];
    gateway = { emitOrderUpdate: jest.fn() };
    service = new OrdersService(store, gateway as unknown as OrdersGateway);
  });

  it('calculates totals and delivery from server menu prices', () => {
    const order = service.create({ area: 'bole', items: [{ id: 'test-dish', qty: 2 }] }, { name: 'Test Customer', phone: '0912345678' });
    expect(order.subtotal).toBe(1000);
    expect(order.deliveryFee).toBe(60);
    expect(order.total).toBe(1060);
  });

  it('filters orders by status and area', () => {
    store.db.orders = [
      { id: 'AE-1', customer: { name: 'A', phone: '0912345678' }, area: 'bole', items: [], instructions: '', status: 'pending', subtotal: 0, deliveryFee: 0, total: 0, createdAt: '2026-01-01', updatedAt: '2026-01-01' },
      { id: 'AE-2', customer: { name: 'B', phone: '0912345679' }, area: 'gerji', items: [], instructions: '', status: 'delivered', subtotal: 0, deliveryFee: 0, total: 0, createdAt: '2026-01-02', updatedAt: '2026-01-02' },
    ];
    expect(service.all('pending', 'bole')).toHaveLength(1);
    expect(service.all('pending', 'gerji')).toHaveLength(0);
  });

  it('emits an order update when an order is created', () => {
    service.create({ area: 'bole', items: [{ id: 'test-dish', qty: 1 }] }, { name: 'Test', phone: '0912345678' });
    expect(gateway.emitOrderUpdate).toHaveBeenCalledTimes(1);
  });
});
