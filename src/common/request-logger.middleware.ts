import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'node:crypto';

@Injectable()
export class RequestLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('RequestLogger');
  use(request: { ip?: string; method: string; originalUrl: string; headers: Record<string, string | string[] | undefined> }, response: { setHeader(name: string, value: string): void }, next: () => void) {
    const traceId = request.headers['x-request-id'] || randomUUID();
    response.setHeader('x-request-id', String(traceId));
    this.logger.log(`${request.ip} ${request.method} ${request.originalUrl}`);
    next();
  }
}
