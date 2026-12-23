import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean) => void) => {
      const allowed = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173').split(',').map((value) => value.trim());
      callback(null, !origin || allowed.includes(origin));
    },
  },
})
export class OrdersGateway {
  @WebSocketServer() server!: Server;

  emitOrderUpdate(order: unknown) {
    this.server?.emit('order:update', order);
  }
}
