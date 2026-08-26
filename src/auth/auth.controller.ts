import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import express from 'express';

import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto/register.dto';
import { LoginDto } from './dto/login.dto/login.dto';
import { JwtAuthGuard } from './guards/jwt-auth/jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
  ) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('refresh')
  refresh(
    @Body('refreshToken') refreshToken: string,
  ) {
    return this.authService.refresh(refreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@Req() request: express.Request) {
    const user = request.user as {
      id: string;
    };

    return this.authService.obtenerUsuarioActual(
      user.id,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Patch('me')
  actualizar(
    @Req() request: express.Request,
    @Body('telefono') telefono: string,
  ) {
    const user = request.user as {
      id: string;
    };

    return this.authService.actualizarTelefono(
      user.id,
      telefono,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Delete('me')
  async eliminar(@Req() request: express.Request) {
    const user = request.user as {
      id: string;
    };

    await this.authService.eliminarCuenta(user.id);

    return {
      message: 'Cuenta eliminada correctamente',
    };
  }
}
