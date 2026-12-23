import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({ cors: { origin: true } })
export class OrdersGateway {
  @WebSocketServer() server!: Server;

  emitOrderUpdate(order: unknown) {
    this.server?.emit('order:update', order);
  }
}
