import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { CreateOrderDto, OrderFilterDto, UpdateOrderStatusDto } from './dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@ApiBearerAuth()
@Controller('api/orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Post()
  @Roles('customer') @UseGuards(AuthGuard('jwt'), RolesGuard)
  create(@Body() dto: CreateOrderDto, @Req() request: { user: { name: string; phone: string } }) { return this.orders.create(dto, request.user); }

  @Get('mine')
  @Roles('customer') @UseGuards(AuthGuard('jwt'), RolesGuard)
  mine(@Req() request: { user: { phone: string } }) { return this.orders.mine(request.user.phone); }

  @Get()
  @Roles('admin') @UseGuards(AuthGuard('jwt'), RolesGuard)
  all(@Query() filter: OrderFilterDto) { return this.orders.all(filter.status, filter.area); }

  @Get(':id')
  @UseGuards(AuthGuard('jwt'))
  findOne(@Param('id') id: string, @Req() request: { user: { role: 'admin' | 'customer'; phone?: string } }) { return this.orders.findOne(id, request.user); }

  @Patch(':id/status')
  @Roles('admin') @UseGuards(AuthGuard('jwt'), RolesGuard)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) { return this.orders.updateStatus(id, dto); }

  @Delete(':id')
  @HttpCode(204)
  @Roles('admin') @UseGuards(AuthGuard('jwt'), RolesGuard)
  remove(@Param('id') id: string) { this.orders.remove(id); return undefined; }
}
