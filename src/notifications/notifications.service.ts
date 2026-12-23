import { Injectable, NotFoundException } from '@nestjs/common';
import { StoreService, NotificationItem } from '../common/store.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly store: StoreService) {}

  findMine(phone: string) {
    const mine = this.store.db.notifications.filter((entry) => entry.customerPhone === phone).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return { unread: mine.filter((entry) => !entry.read).length, notifications: mine.map(({ customerPhone: _phone, ...entry }) => entry) };
  }

  readAll(phone: string) {
    const mine = this.store.db.notifications.filter((entry) => entry.customerPhone === phone);
    mine.forEach((entry) => { entry.read = true; });
    this.store.save();
    return { updated: mine.length };
  }

  readOne(id: string, phone: string) {
    const entry = this.store.db.notifications.find((item) => item.id === id && item.customerPhone === phone);
    if (!entry) throw new NotFoundException('Notification not found.');
    entry.read = true;
    this.store.save();
    const { customerPhone: _phone, ...publicEntry } = entry;
    return publicEntry;
  }

  clear(phone: string) {
    this.store.db.notifications = this.store.db.notifications.filter((entry) => entry.customerPhone !== phone);
    this.store.save();
  }
}
