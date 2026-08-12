import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';

@Injectable()
export class InternalApiKeyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | undefined> }>();
    const provided = request.headers['x-internal-api-key'];
    const expected = process.env.INTERNAL_API_KEY;

    if (!expected) {
      throw new ForbiddenException('INTERNAL_API_KEY is not configured');
    }

    if (!provided || provided !== expected) {
      throw new ForbiddenException('Invalid internal API key');
    }

    return true;
  }
}
