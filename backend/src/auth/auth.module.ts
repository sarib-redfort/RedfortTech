import { Module } from '@nestjs/common';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './jwt.strategy.js';
import { UsersModule } from '../users/users.module.js';

/**
 * AuthModule wires together all authentication-related providers.
 *
 * - PassportModule: integrates Passport strategies into NestJS
 * - JwtModule: provides JwtService for signing and verifying tokens
 * - JwtStrategy: validates incoming JWT tokens on protected routes
 *
 * JwtModule and AuthService are exported so future modules can
 * protect their routes using JwtAuthGuard without re-configuring JWT.
 */
@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.getOrThrow<string>('JWT_SECRET');
        const expiresIn = configService.get<string>('JWT_EXPIRES_IN', '7d');

        const signOptions: JwtSignOptions = {
          expiresIn: expiresIn as JwtSignOptions['expiresIn'],
        };

        return { secret, signOptions };
      },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
