import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';

/** Fields safe to return over the API — never includes the password hash. */
const PUBLIC_FIELDS = {
  id: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

const SALT_ROUNDS = 10;

/**
 * UsersService owns the admin account records used to sign in to the CMS.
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

  // ==========================================
  // ADMIN CRUD
  // ==========================================

  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'asc' },
      select: PUBLIC_FIELDS,
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: PUBLIC_FIELDS,
    });
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return user;
  }

  async create(dto: CreateUserDto) {
    const existing = await this.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('A user with that email already exists.');
    }

    return this.prisma.user.create({
      data: {
        ...dto,
        password: await bcrypt.hash(dto.password, SALT_ROUNDS),
      },
      select: PUBLIC_FIELDS,
    });
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOne(id);

    if (dto.email) {
      const owner = await this.findByEmail(dto.email);
      if (owner && owner.id !== id) {
        throw new ConflictException('A user with that email already exists.');
      }
    }

    const data: Record<string, unknown> = { ...dto };
    // An omitted password means "leave it unchanged".
    if (dto.password) {
      data.password = await bcrypt.hash(dto.password, SALT_ROUNDS);
    } else {
      delete data.password;
    }

    return this.prisma.user.update({
      where: { id },
      data,
      select: PUBLIC_FIELDS,
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    // Refuse to remove the last account, which would lock everyone out.
    const total = await this.prisma.user.count();
    if (total <= 1) {
      throw new BadRequestException(
        'Cannot delete the only remaining admin user.',
      );
    }

    return this.prisma.user.delete({
      where: { id },
      select: PUBLIC_FIELDS,
    });
  }
}
