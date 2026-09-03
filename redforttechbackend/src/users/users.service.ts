import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * UsersService handles all database operations for the User model.
 *
 * It is intentionally kept minimal for Phase 1. Future phases can extend
 * this service with user management operations (update, delete, etc.).
 */
@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Find a user by their email address.
   * Used during authentication to look up the admin account.
   */
  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  /**
   * Find a user by their UUID.
   * Used by JwtStrategy to validate the token subject (sub).
   */
  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }
}
