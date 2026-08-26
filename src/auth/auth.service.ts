import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { User } from '../users/entities/user.entity';
import { RegisterDto } from './dto/register.dto/register.dto';
import { LoginDto } from './dto/login.dto/login.dto';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface JwtPayload {
  sub: string;
  correo: string;
  role: User['role'];
  type: 'access' | 'refresh';
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(
    dto: RegisterDto,
  ): Promise<{
    user: Omit<User, 'passwordHash'>;
    tokens: AuthTokens;
  }> {
    const user = await this.usersService.create(dto);

    const tokens = await this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      tokens,
    };
  }

  async login(
    dto: LoginDto,
  ): Promise<{
    user: Omit<User, 'passwordHash'>;
    tokens: AuthTokens;
  }> {
    const user = await this.usersService.findByEmail(dto.correo);

    if (!user) {
      throw new UnauthorizedException(
        'Credenciales inválidas',
      );
    }

    const passwordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );

    if (!passwordValid) {
      throw new UnauthorizedException(
        'Credenciales inválidas',
      );
    }

    if (!user.activo) {
      throw new UnauthorizedException(
        'Cuenta deshabilitada, contacta a soporte',
      );
    }

    const tokens = await this.generateTokens(user);

    return {
      user: this.sanitizeUser(user),
      tokens,
    };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    if (!refreshToken) {
      throw new UnauthorizedException(
        'Refresh token requerido',
      );
    }

    try {
      const payload =
        await this.jwtService.verifyAsync<JwtPayload>(
          refreshToken,
          {
            secret: process.env.JWT_REFRESH_SECRET,
          },
        );

      if (payload.type !== 'refresh') {
        throw new UnauthorizedException(
          'Token inválido',
        );
      }

      if (!payload.sub) {
        throw new UnauthorizedException(
          'Token inválido',
        );
      }

      const user = await this.usersService.findById(
        payload.sub,
      );

      if (!user || !user.activo) {
        throw new UnauthorizedException(
          'Usuario no autorizado',
        );
      }

      return this.generateTokens(user);
    } catch {
      throw new UnauthorizedException(
        'Refresh token inválido o expirado',
      );
    }
  }

  async obtenerUsuarioActual(
    id: string,
  ): Promise<Omit<User, 'passwordHash'>> {
    const user = await this.usersService.findById(id);

    if (!user || !user.activo) {
      throw new UnauthorizedException(
        'Usuario no autorizado',
      );
    }

    return this.sanitizeUser(user);
  }

  async actualizarTelefono(
    id: string,
    telefono: string,
  ): Promise<Omit<User, 'passwordHash'>> {
    const user = await this.usersService.actualizarTelefono(
      id,
      telefono,
    );

    return this.sanitizeUser(user);
  }

  async eliminarCuenta(id: string): Promise<void> {
    await this.usersService.eliminar(id);
  }

  private async generateTokens(
    user: User,
  ): Promise<AuthTokens> {
    const basePayload = {
      sub: user.id,
      correo: user.correo,
      role: user.role,
    };

    const [accessToken, refreshToken] =
      await Promise.all([
        this.jwtService.signAsync(
          {
            ...basePayload,
            type: 'access',
          },
          {
            secret: process.env.JWT_ACCESS_SECRET,
            expiresIn: '15m',
          },
        ),

        this.jwtService.signAsync(
          {
            ...basePayload,
            type: 'refresh',
          },
          {
            secret: process.env.JWT_REFRESH_SECRET,
            expiresIn: '7d',
          },
        ),
      ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  private sanitizeUser(
    user: User,
  ): Omit<User, 'passwordHash'> {
    const { passwordHash, ...safeUser } = user;

    return safeUser;
  }
}
