import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';

import { Role } from '../../../common/enums/role.enum/role.enum';

export class RegisterDto {
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  nombre!: string;

  @IsEmail({}, { message: 'Correo inválido' })
  correo!: string;

  @IsNotEmpty({ message: 'El teléfono es obligatorio' })
  @Matches(/^\+?[0-9]{10,15}$/, {
    message: 'Teléfono inválido (10 a 15 dígitos, puede incluir +)',
  })
  telefono!: string;

  @IsString()
  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @MinLength(8, {
    message: 'La contraseña debe tener al menos 8 caracteres',
  })
  password!: string;

  @IsEnum(Role, {
    message: 'El rol debe ser cliente o mecanico',
  })
  role!: Role.CLIENTE | Role.MECANICO;
}
