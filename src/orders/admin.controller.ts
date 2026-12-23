import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { OrdersService } from './orders.service';

@ApiTags('Admin')
@ApiBearerAuth()
@Controller('api/admin')
@Roles('admin')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class AdminController {
  constructor(private readonly orders: OrdersService) {}
  @Get('stats') stats() { return this.orders.stats(); }
}
