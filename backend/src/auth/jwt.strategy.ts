import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service.js';

/**
 * JwtPayload represents the claims we embed in the JWT when signing.
 */
interface JwtPayload {
  sub: string;
  email: string;
  iat?: number;
  exp?: number;
}

/**
 * JwtStrategy validates incoming JWT tokens on protected routes.
 *
 * It is used by JwtAuthGuard (extends AuthGuard('jwt')).
 * On success, the returned object is attached to `request.user`.
 */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /**
   * Called after the JWT signature is verified by Passport.
   * Fetches the user from DB to ensure the account still exists.
   *
   * @returns The sanitised user object attached to request.user
   * @throws UnauthorizedException if the user no longer exists
   */
  async validate(payload: JwtPayload) {
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Invalid or expired token');
    }
    // Return only safe fields — this is attached to request.user
    return { id: user.id, name: user.name, email: user.email };
  }
}
