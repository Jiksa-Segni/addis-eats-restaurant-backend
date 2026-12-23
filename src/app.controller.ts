import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { StoreService } from './common/store.service';

@ApiTags('Health')
@Controller('api')
export class AppController {
  constructor(private readonly store: StoreService) {}

  @Get('health') health() { return { ok: true, dishes: this.store.db.dishes.length, orders: this.store.db.orders.length }; }
}
