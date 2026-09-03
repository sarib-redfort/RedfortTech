import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service.js';
import { LoginDto } from '../users/dto/login.dto.js';

/**
 * AuthService handles the core authentication business logic.
 *
 * Responsibilities:
 * - Validate credentials (email + bcrypt password comparison)
 * - Sign and return a JWT access token
 * - Return a sanitised user object (never includes the password)
 */
@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Validates the provided credentials and returns a JWT access token
   * along with a sanitised user object.
   *
   * @throws UnauthorizedException if the email does not exist or the password is wrong.
   */
  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // 1. Look up the user — use a generic error to avoid email enumeration
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      this.logger.warn(`Failed login attempt for email: ${email}`);
      throw new UnauthorizedException('Invalid email or password');
    }

    // 2. Verify the password against the stored bcrypt hash
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      this.logger.warn(
        `Failed login attempt for email: ${email} (bad password)`,
      );
      throw new UnauthorizedException('Invalid email or password');
    }

    // 3. Sign the JWT — sub is the standard claim for the user identifier
    const payload = { sub: user.id, email: user.email };
    const accessToken = this.jwtService.sign(payload);

    this.logger.log(`Admin login successful: ${user.email}`);

    // 4. Return token + sanitised user (password is never included)
    return {
      accessToken,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    };
  }
}
