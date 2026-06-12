import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';

type HttpExceptionResponseBody = {
  message?: string | string[];
  error?: string;
};

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = isHttpException
      ? exception.getResponse()
      : 'Internal server error';

    const normalized = this.normalizeExceptionResponse(exceptionResponse);

    if (!isHttpException) {
      const error =
        exception instanceof Error ? exception : new Error(String(exception));

      this.logger.error(error.message, error.stack);
    }

    response.status(status).json({
      success: false,
      error: normalized.error ?? '',
      message: normalized.message,
    });
  }

  private normalizeExceptionResponse(
    response: string | object,
  ): HttpExceptionResponseBody {
    if (typeof response === 'string') {
      return {
        message: response,
        error: '',
      };
    }

    const maybeResponse = response as HttpExceptionResponseBody;

    return {
      message: maybeResponse.message ?? 'Unexpected error',
      error: maybeResponse.error ?? '',
    };
  }
}
