import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import { MechanicsService } from './mechanics.service';

import { CreateMechanicProfileDto } from './dto/create-mechanic-profile.dto';
import { UpdateMechanicProfileDto } from './dto/update-mechanic-profile.dto';
import { NearbyQueryDto } from './dto/nearby-query.dto';

import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles/roles.guard';

import { Roles } from '../common/decorators/roles/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user/current-user.decorator';

import { Role } from '../common/enums/role.enum/role.enum';

@Controller('mechanics')
export class MechanicsController {
  private readonly logger = new Logger(
    MechanicsController.name,
  );

  constructor(
    private readonly mechanicsService: MechanicsService,
  ) {}

  @Get('nearby')
  findNearby(
    @Query() query: NearbyQueryDto,
  ) {
    this.logger.debug(
      `GET /mechanics/nearby - lat=${query.lat}, lng=${query.lng}, radio=${query.radio}`,
    );

    return this.mechanicsService.findNearby(
      query,
    );
  }

  @Get('profile/me')
  @UseGuards(
    JwtAuthGuard,
    RolesGuard,
  )
  @Roles(Role.MECANICO)
  getMyProfile(
    @CurrentUser() user: { id: string },
  ) {
    this.logger.debug(
      `GET /mechanics/profile/me - userId=${user.id}`,
    );

    return this.mechanicsService.findByUserId(
      user.id,
    );
  }

  @Post('profile')
  @UseGuards(
    JwtAuthGuard,
    RolesGuard,
  )
  @Roles(Role.MECANICO)
  createProfile(
    @CurrentUser() user: { id: string },
    @Body() dto: CreateMechanicProfileDto,
  ) {
    this.logger.debug(
      `POST /mechanics/profile - userId=${user.id}`,
    );

    this.logger.debug(
      `Datos recibidos: ${JSON.stringify({
        descripcion: dto.descripcion,
        zonaTrabajo: dto.zonaTrabajo,
        latitud: dto.latitud,
        longitud: dto.longitud,
      })}`,
    );

    return this.mechanicsService.createProfile(
      user.id,
      dto,
    );
  }

  @Patch('profile/me')
  @UseGuards(
    JwtAuthGuard,
    RolesGuard,
  )
  @Roles(Role.MECANICO)
  updateMyProfile(
    @CurrentUser() user: { id: string },
    @Body() dto: UpdateMechanicProfileDto,
  ) {
    this.logger.debug(
      `PATCH /mechanics/profile/me - userId=${user.id}`,
    );

    this.logger.debug(
      `Campos recibidos: ${JSON.stringify(dto)}`,
    );

    return this.mechanicsService.update(
      user.id,
      dto,
    );
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
  ) {
    this.logger.debug(
      `GET /mechanics/${id}`,
    );

    return this.mechanicsService.findOne(id);
  }
}
