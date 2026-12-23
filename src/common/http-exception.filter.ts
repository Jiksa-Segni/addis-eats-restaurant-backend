import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const context = host.switchToHttp();
    const response = context.getResponse();
    const request = context.getRequest();
    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: unknown;

    if (exception instanceof HttpException) {
      const payload = exception.getResponse();
      if (typeof payload === 'string') message = payload;
      else if (typeof payload === 'object') {
        const object = payload as { message?: unknown; error?: unknown };
        message = Array.isArray(object.message) ? 'Please check the submitted fields.' : String(object.message || object.error || exception.message);
        details = object.message;
      }
    } else {
      this.logger.error((exception as Error)?.message, (exception as Error)?.stack);
    }

    response.status(status).json({ statusCode: status, error: message, details: details ?? null, path: request.url, timestamp: new Date().toISOString() });
  }
}
