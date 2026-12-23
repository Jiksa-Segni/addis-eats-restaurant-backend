import { Controller, Delete, Get, HttpCode, Param, Patch, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/roles.decorator';
import { RolesGuard } from '../common/roles.guard';
import { NotificationsService } from './notifications.service';

@ApiTags('Notifications')
@ApiBearerAuth()
@Controller('api/notifications')
@Roles('customer')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class NotificationsController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get() findMine(@Req() request: { user: { phone: string } }) { return this.notifications.findMine(request.user.phone); }

  @Patch('read-all') readAll(@Req() request: { user: { phone: string } }) { return this.notifications.readAll(request.user.phone); }

  @Patch(':id/read') readOne(@Param('id') id: string, @Req() request: { user: { phone: string } }) { return this.notifications.readOne(id, request.user.phone); }

  @Delete()
  @HttpCode(204)
  clear(@Req() request: { user: { phone: string } }) { this.notifications.clear(request.user.phone); return undefined; }
}
