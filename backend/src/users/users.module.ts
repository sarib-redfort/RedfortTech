import { Module } from '@nestjs/common';
import { UsersService } from './users.service.js';
import { UsersController } from './users.controller.js';

/**
 * UsersModule encapsulates user-related business logic.
 * UsersService is exported so AuthModule can use it for login validation
 * and JwtStrategy can validate token subjects.
 */
@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
