import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

export type Role = 'admin' | 'customer';
export interface Dish { id: string; name: string; description: string; category: string; tag?: string; price: number; image: string; }
export interface OrderLine { id: string; name: string; price: number; image: string; qty: number; }
export interface Order { id: string; customer: { name: string; phone: string }; area: string; items: OrderLine[]; instructions: string; status: 'pending' | 'preparing' | 'delivering' | 'delivered'; subtotal: number; deliveryFee: number; total: number; createdAt: string; updatedAt: string; }
export interface NotificationItem { id: string; customerPhone: string; title: string; message: string; tone: string; orderId?: string; href: string; read: boolean; createdAt: string; }
export interface Database { dishes: Dish[]; orders: Order[]; customers: Array<{ name: string; phone: string; createdAt: string }>; notifications: NotificationItem[]; }

const deliveryAreas: Record<string, number> = { bole: 60, kazanchis: 70, megenagna: 70, gerji: 80, 'old-airport': 80, piassa: 90, summit: 110 };

@Injectable()
export class StoreService implements OnModuleInit {
  private readonly logger = new Logger(StoreService.name);
  private readonly dataDir = join(process.cwd(), 'data');
  private readonly dbPath = join(this.dataDir, 'db.json');
  db: Database = { dishes: [], orders: [], customers: [], notifications: [] };

  onModuleInit() {
    mkdirSync(this.dataDir, { recursive: true });
    if (existsSync(this.dbPath)) {
      try {
        const parsed = JSON.parse(readFileSync(this.dbPath, 'utf8')) as Database;
        if (Array.isArray(parsed.dishes) && Array.isArray(parsed.orders)) {
          this.db = parsed;
          this.logger.log(`Loaded ${parsed.dishes.length} dishes and ${parsed.orders.length} orders`);
          return;
        }
      } catch (error) {
        this.logger.warn(`Corrupt database ignored: ${(error as Error).message}`);
      }
    }

    const menu = JSON.parse(readFileSync(join(process.cwd(), 'public', 'menu-data.json'), 'utf8')) as Dish[];
    this.db = { dishes: menu, orders: this.seedOrders(menu), customers: [], notifications: [] };
    this.save();
    this.logger.log(`Seeded ${menu.length} dishes`);
  }

  save() {
    mkdirSync(this.dataDir, { recursive: true });
    writeFileSync(this.dbPath, JSON.stringify(this.db, null, 2));
  }

  areaFee(area: string, subtotal: number) {
    return subtotal >= 2000 ? 0 : deliveryAreas[area] ?? 0;
  }

  private seedOrders(dishes: Dish[]): Order[] {
    const samples = [
      ['Hanna Bekele', '0911234567', 'bole', 'delivered', 'doro-wat', 'doro-wat'],
      ['Yonas Tesfaye', '0912445890', 'kazanchis', 'delivered', 'margherita', 'mango-juice'],
      ['Selam Girma', '0930118224', 'gerji', 'preparing', 'addis-smash-burger', 'crispy-chicken-burger'],
      ['Abel Mekonnen', '0988776655', 'piassa', 'pending', 'beyaynetu', 'kitfo'],
      ['Meron Haile', '0911909090', 'summit', 'delivering', 'berbere-chicken-pizza', 'berbere-chicken-pizza'],
    ] as const;
    return samples.map((sample, index) => {
      const dishOne = dishes.find((dish) => dish.id === sample[4]);
      const dishTwo = dishes.find((dish) => dish.id === sample[5]);
      const items: OrderLine[] = [dishOne, dishTwo].filter(Boolean).map((dish, itemIndex) => ({ id: dish!.id, name: dish!.name, price: dish!.price, image: dish!.image, qty: itemIndex === 0 ? 2 : 1 }));
      const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
      const deliveryFee = this.areaFee(sample[2], subtotal);
      const now = new Date(Date.now() - (index + 1) * 60 * 60 * 1000).toISOString();
      return { id: `AE-${1041 + index}`, customer: { name: sample[0], phone: sample[1] }, area: sample[2], items, instructions: '', status: sample[3], subtotal, deliveryFee, total: subtotal + deliveryFee, createdAt: now, updatedAt: now };
    }).reverse();
  }
}
