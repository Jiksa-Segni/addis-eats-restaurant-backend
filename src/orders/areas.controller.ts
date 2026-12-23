import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

const areas = [
  { id: 'bole', name: 'Bole', fee: 60, minutes: 25 },
  { id: 'kazanchis', name: 'Kazanchis', fee: 70, minutes: 30 },
  { id: 'megenagna', name: 'Megenagna', fee: 70, minutes: 25 },
  { id: 'gerji', name: 'Gerji', fee: 80, minutes: 30 },
  { id: 'old-airport', name: 'Old Airport', fee: 80, minutes: 35 },
  { id: 'piassa', name: 'Piassa', fee: 90, minutes: 35 },
  { id: 'summit', name: 'Summit', fee: 110, minutes: 45 },
];

@ApiTags('Areas')
@Controller('api/areas')
export class AreasController {
  @Get() findAll() { return { freeDeliveryThreshold: 2000, areas }; }
}
