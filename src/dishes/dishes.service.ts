import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { randomUUID } from 'node:crypto';
import { StoreService, Dish } from '../common/store.service';
import { DishDto } from './dto';

@Injectable()
export class DishesService {
  constructor(private readonly store: StoreService) {}

  findAll(category?: string, search?: string) {
    let dishes = [...this.store.db.dishes];
    if (category) dishes = dishes.filter((dish) => dish.category === category.toLowerCase());
    if (search) {
      const needle = search.trim().toLowerCase();
      dishes = dishes.filter((dish) => [dish.name, dish.description, dish.category, dish.tag].filter(Boolean).some((value) => String(value).toLowerCase().includes(needle)));
    }
    return dishes;
  }

  findOne(id: string) {
    const dish = this.store.db.dishes.find((entry) => entry.id === id);
    if (!dish) throw new NotFoundException('Dish not found.');
    return dish;
  }

  create(dto: DishDto) {
    const base = dto.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'dish';
    let id = base;
    let suffix = 2;
    while (this.store.db.dishes.some((dish) => dish.id === id)) id = `${base}-${suffix++}`;
    const dish: Dish = { id, name: dto.name.trim(), description: dto.description.trim(), category: dto.category.trim().toLowerCase(), tag: dto.tag?.trim(), price: dto.price, image: dto.image?.trim() || '' };
    this.store.db.dishes.push(dish);
    this.store.save();
    return dish;
  }

  update(id: string, dto: DishDto) {
    const existing = this.findOne(id);
    const updated: Dish = { id, name: dto.name.trim(), description: dto.description.trim(), category: dto.category.trim().toLowerCase(), tag: dto.tag?.trim(), price: dto.price, image: dto.image?.trim() || existing.image };
    this.store.db.dishes = this.store.db.dishes.map((dish) => dish.id === id ? updated : dish);
    this.store.save();
    return updated;
  }

  remove(id: string) {
    this.findOne(id);
    this.store.db.dishes = this.store.db.dishes.filter((dish) => dish.id !== id);
    this.store.save();
  }

  async processUpload(file: Express.Multer.File) {
    if (!file) throw new BadRequestException('An image file is required.');
    if (file.size > 5 * 1024 * 1024) throw new BadRequestException('Image exceeds the 5 MB limit.');
    let metadata;
    try { metadata = await sharp(file.buffer).metadata(); } catch { throw new BadRequestException('File is not a readable image.'); }
    if (!metadata.format || !['jpeg', 'png', 'webp'].includes(metadata.format)) throw new BadRequestException('Only JPEG, PNG, and WebP images are allowed.');

    const uploadDir = join(process.cwd(), 'public', 'uploads');
    mkdirSync(uploadDir, { recursive: true });
    const filename = `${randomUUID()}.jpg`;
    await sharp(file.buffer).rotate().resize({ width: 1200, height: 1200, fit: 'inside', withoutEnlargement: true }).jpeg({ quality: 82 }).toFile(join(uploadDir, filename));
    return { url: `/uploads/${filename}` };
  }
}
