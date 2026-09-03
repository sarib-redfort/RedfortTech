import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * JwtAuthGuard protects routes that require a valid JWT token.
 *
 * Usage: Apply @UseGuards(JwtAuthGuard) on any controller or route handler
 * that should only be accessible to authenticated admins.
 *
 * @example
 * @UseGuards(JwtAuthGuard)
 * @Get('protected-resource')
 * getProtectedResource(@Request() req) {
 *   return { user: req.user };
 * }
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  /**
   * Override handleRequest to provide a cleaner error message
   * instead of Passport's default error.
   */
  handleRequest<TUser = any>(err: any, user: any): TUser {
    if (err || !user) {
      throw err ?? new UnauthorizedException('Invalid or expired token');
    }
    return user as TUser;
  }
}
