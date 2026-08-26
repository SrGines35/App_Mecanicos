import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';

import { RequestsService } from './requests.service';

import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestStatusDto } from './dto/update-request-status.dto';
import { UpdateRequestCostsDto } from './dto/update-request-costs.dto';
import { RateRequestDto } from './dto/rate-request.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';

import { Roles } from '../common/decorators/roles/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user/current-user.decorator';

import { Role } from '../common/enums/role.enum/role.enum';
import { User } from '../users/entities/user.entity';

@Controller('solicitudes')
@UseGuards(JwtAuthGuard, RolesGuard)
export class RequestsController {
  constructor(
    private readonly requestsService: RequestsService,
  ) {}

  @Post()
  @Roles(Role.CLIENTE)
  crear(
    @CurrentUser() usuario: User,
    @Body() dto: CreateRequestDto,
  ) {
    return this.requestsService.crear(
      usuario,
      dto,
    );
  }

  @Get()
  @Roles(Role.MECANICO, Role.ADMIN)
  listar() {
    return this.requestsService.listar();
  }

  @Get('mias')
  @Roles(Role.CLIENTE)
  listarMias(
    @CurrentUser() usuario: User,
  ) {
    return this.requestsService.listarMias(
      usuario,
    );
  }

  @Get(':id')
  @Roles(Role.CLIENTE, Role.MECANICO, Role.ADMIN)
  obtener(
    @Param('id') id: string,
  ) {
    return this.requestsService.obtenerPorId(id);
  }

  @Patch(':id/estado')
  @Roles(Role.CLIENTE, Role.MECANICO)
  cambiarEstado(
    @Param('id') id: string,
    @CurrentUser() usuario: User,
    @Body() dto: UpdateRequestStatusDto,
  ) {
    return this.requestsService.cambiarEstado(
      id,
      usuario,
      dto,
    );
  }

  @Patch(':id/costos')
  @Roles(Role.MECANICO)
  guardarCostos(
    @Param('id') id: string,
    @CurrentUser() usuario: User,
    @Body() dto: UpdateRequestCostsDto,
  ) {
    return this.requestsService.guardarCostos(
      id,
      usuario,
      dto,
    );
  }

  @Patch(':id/calificacion')
  @Roles(Role.CLIENTE)
  calificar(
    @Param('id') id: string,
    @CurrentUser() usuario: User,
    @Body() dto: RateRequestDto,
  ) {
    return this.requestsService.calificar(
      id,
      usuario,
      dto,
    );
  }
}
