import { Module } from '@nestjs/common';
import { StoreService } from '../common/store.service';
import { DishesController } from './dishes.controller';
import { DishesService } from './dishes.service';

@Module({ controllers: [DishesController], providers: [DishesService], exports: [DishesService] })
export class DishesModule {}
