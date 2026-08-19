import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<User> {
    const usuarioExistente = await this.usersRepository.findOne({
      where: {
        correoElectronico: createUserDto.correoElectronico,
      },
    });

    if (usuarioExistente) {
      throw new ConflictException(
        'Ya existe un usuario con ese correo electrónico',
      );
    }

    const user = this.usersRepository.create(createUserDto);

    return await this.usersRepository.save(user);
  }

  async findAll(): Promise<User[]> {
    return await this.usersRepository.find();
  }

  async findOne(id: number): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
    });

    if (!user) {
      throw new NotFoundException(
        `No se encontró el usuario con ID ${id}`,
      );
    }

    return user;
  }

  async update(
    id: number,
    updateUserDto: UpdateUserDto,
  ): Promise<User> {
    const user = await this.findOne(id);

    if (
      updateUserDto.correoElectronico &&
      updateUserDto.correoElectronico !== user.correoElectronico
    ) {
      const usuarioExistente = await this.usersRepository.findOne({
        where: {
          correoElectronico: updateUserDto.correoElectronico,
        },
      });

      if (usuarioExistente) {
        throw new ConflictException(
          'Ya existe un usuario con ese correo electrónico',
        );
      }
    }

    Object.assign(user, updateUserDto);

    return await this.usersRepository.save(user);
  }

  async remove(id: number): Promise<void> {
    const user = await this.findOne(id);

    await this.usersRepository.remove(user);
  }
}