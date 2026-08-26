import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import {
  ExtractJwt,
  Strategy,
} from 'passport-jwt';

import { UsersService } from '../../users/users.service';
import { User } from '../../users/entities/user.entity';

interface JwtAccessPayload {
  sub: string;
  correo: string;
  role: User['role'];
  type: 'access';
}

@Injectable()
export class JwtStrategy extends PassportStrategy(
  Strategy,
) {
  constructor(
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest:
        ExtractJwt.fromAuthHeaderAsBearerToken(),

      ignoreExpiration: false,

      secretOrKey:
        process.env.JWT_ACCESS_SECRET ??
        (() => {
          throw new Error(
            'JWT_ACCESS_SECRET is not configured',
          );
        })(),
    });
  }

  async validate(payload: JwtAccessPayload) {
    if (payload.type !== 'access') {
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

    return {
      id: user.id,
      correo: user.correo,
      role: user.role,
    };
  }
}
