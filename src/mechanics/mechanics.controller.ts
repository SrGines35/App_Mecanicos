import { Controller, Post, Patch, Get, Body, Param } from '@nestjs/common';
import { MechanicsService } from './mechanics.service';
import { CreateMechanicDto } from './dto/create-mechanic.dto';
import { UpdateMechanicDto } from './dto/update-mechanic.dto';

@Controller('mechanics')
export class MechanicsController {
  constructor(private readonly mechanicsService: MechanicsService) {}

  @Get('me')
  async findMyProfile() {
    const perfil = await this.mechanicsService.findMe();
    return {
      exito: true,
      data: perfil, // Si es null, Angular sabrá que debe crearlo con POST
    };
  }

  @Post()
  async create(@Body() createMechanicDto: CreateMechanicDto) {
    const perfilCreado = await this.mechanicsService.create(createMechanicDto);
    return {
      exito: true,
      mensaje: 'Perfil creado correctamente',
      data: perfilCreado,
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateMechanicDto: UpdateMechanicDto,
  ) {
    const perfilActualizado = await this.mechanicsService.update(id, updateMechanicDto);
    return {
      exito: true,
      mensaje: 'Perfil actualizado correctamente',
      data: perfilActualizado,
    };
  }
}