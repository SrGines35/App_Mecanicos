import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly usersService: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey:
        process.env.JWT_ACCESS_SECRET ??
        (() => {
          throw new Error('JWT_ACCESS_SECRET is not configured');
        })(),
    });
  }

  async validate(payload: {
    sub: string;
    correo: string;
    role: string;
  }) {
    const user = await this.usersService.findById(payload.sub);

    if (!user || !user.activo) {
      throw new UnauthorizedException();
    }

    return {
      id: user.id,
      correo: user.correo,
      role: user.role,
    };
  }
}
