import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const isProduction = process.env.NODE_ENV === 'production';

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let details: unknown = undefined;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse() as
        | string
        | { message?: string | string[]; error?: string; details?: unknown };

      if (typeof payload === 'string') {
        message = payload;
      } else if (payload?.message) {
        message = Array.isArray(payload.message)
          ? payload.message.join(', ')
          : payload.message;
        details = payload.details;
      } else {
        message = exception.message;
      }
    } else if (exception instanceof Error) {
      message = exception.message || message;
      details = exception.stack;
    }

    const logMessage = `${request.method} ${request.url} -> ${status}: ${message}`;
    if (status >= 500) {
      this.logger.error(logMessage);
      if (exception instanceof Error && exception.stack) {
        this.logger.error(exception.stack);
      }
    } else {
      this.logger.warn(logMessage);
    }

    response.status(status).json({
      statusCode: status,
      error: message,
      ...(isProduction ? {} : { details }),
      path: request.url,
      timestamp: new Date().toISOString(),
    });
  }
}

