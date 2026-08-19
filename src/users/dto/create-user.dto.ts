import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsPhoneNumber,
  IsString,
  MinLength,
} from 'class-validator';

export enum TipoUsuario {
  ADMIN = 'admin',
  CLIENTE = 'cliente',
  EMPLEADO = 'empleado',
}

export class CreateUserDto {
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  @IsString({ message: 'El nombre debe ser texto' })
  nombre!: string;

  @IsNotEmpty({ message: 'El apellido es obligatorio' })
  @IsString({ message: 'El apellido debe ser texto' })
  apellido!: string;

  @IsNotEmpty({ message: 'El correo electrónico es obligatorio' })
  @IsEmail({}, { message: 'El correo electrónico no es válido' })
  correoElectronico!: string;

  @IsNotEmpty({ message: 'El número de teléfono es obligatorio' })
  @IsPhoneNumber('MX', {
    message: 'El número de teléfono no es válido',
  })
  numeroTelefono!: string;

  @IsNotEmpty({ message: 'El tipo de usuario es obligatorio' })
  @IsEnum(TipoUsuario, {
    message: 'El tipo de usuario debe ser admin, cliente o empleado',
  })
  tipoUsuario!: TipoUsuario;

  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  @IsString({ message: 'La contraseña debe ser texto' })
  @MinLength(8, {
    message: 'La contraseña debe tener mínimo 8 caracteres',
  })
  contraseña!: string;
}