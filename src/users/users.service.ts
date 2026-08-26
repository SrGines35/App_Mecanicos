import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { RegisterDto } from '../auth/dto/register.dto/register.dto';

const SALT_ROUNDS = 10;

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async findByEmail(correo: string): Promise<User | null> {
    const correoNormalizado = correo.trim().toLowerCase();

    return this.usersRepository.findOne({
      where: {
        correo: correoNormalizado,
      },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { id },
    });
  }

  async create(dto: RegisterDto): Promise<User> {
    const correo = dto.correo.trim().toLowerCase();

    const existente = await this.findByEmail(correo);

    if (existente) {
      throw new ConflictException(
        'Ya existe una cuenta con ese correo',
      );
    }

    const passwordHash = await bcrypt.hash(
      dto.password,
      SALT_ROUNDS,
    );

    const user = this.usersRepository.create({
      nombre: dto.nombre.trim(),
      correo,
      telefono: dto.telefono?.trim() ?? null,
      passwordHash,
      role: dto.role,
    });

    return this.usersRepository.save(user);
  }

  async actualizarTelefono(
    id: string,
    telefono: string,
  ): Promise<User> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    user.telefono = telefono.trim();

    return this.usersRepository.save(user);
  }

  async eliminar(id: string): Promise<void> {
    const user = await this.findById(id);

    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    await this.usersRepository.remove(user);
  }
}
