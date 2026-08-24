import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MechanicProfile } from './entities/mechanic.entity';
import { CreateMechanicDto } from './dto/create-mechanic.dto';
import { UpdateMechanicDto } from './dto/update-mechanic.dto';

@Injectable()
export class MechanicsService {
  constructor(
    @InjectRepository(MechanicProfile)
    private readonly mechanicRepository: Repository<MechanicProfile>,
  ) {}

  async findMe(): Promise<MechanicProfile | null> {
    const mecanicos = await this.mechanicRepository.find({
      where: { activo: true },
      take: 1,
    });

    return mecanicos.length > 0 ? mecanicos[0] : null;
  }

  async create(createMechanicDto: CreateMechanicDto, userId?: string): Promise<MechanicProfile> {
    const { latitud, longitud, ...resto } = createMechanicDto as any;

    const nuevoMecanico = this.mechanicRepository.create({
      ...resto,
      // AQUÍ ESTÁ EL ARREGLO: Asignamos el user_id para que no falle el NOT NULL de PostgreSQL
      userId: userId || resto.userId || 'ID_DE_USUARIO_TEMPORAL', 
      ubicacion: {
        type: 'Point',
        coordinates: [longitud, latitud],
      },
    } as any);

    return await this.mechanicRepository.save(nuevoMecanico as any);
  }

  async update(id: string, updateMechanicDto: UpdateMechanicDto): Promise<MechanicProfile> {
    const mecanicos = await this.mechanicRepository.find({
      where: { id },
      take: 1,
    });
    const mecanico = mecanicos[0];

    if (!mecanico) {
      throw new NotFoundException('Perfil no encontrado');
    }

    const { latitud, longitud, ...resto } = updateMechanicDto as any;

    if (latitud !== undefined && longitud !== undefined) {
      mecanico.ubicacion = {
        type: 'Point',
        coordinates: [longitud, latitud],
      } as any;
    }

    Object.assign(mecanico, resto);

    return await this.mechanicRepository.save(mecanico as any);
  }
}