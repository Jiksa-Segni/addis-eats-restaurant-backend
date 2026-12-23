import { Module } from '@nestjs/common';
import { StoreService } from '../common/store.service';
import { OrdersController } from './orders.controller';
import { OrdersGateway } from './orders.gateway';
import { OrdersService } from './orders.service';
import { AreasController } from './areas.controller';
import { AdminController } from './admin.controller';

@Module({ controllers: [OrdersController, AreasController, AdminController], providers: [OrdersService, OrdersGateway] , exports: [OrdersService] })
export class OrdersModule {}
