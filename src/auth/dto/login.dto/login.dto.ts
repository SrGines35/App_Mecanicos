import { IsEmail, IsNotEmpty } from 'class-validator';

export class LoginDto {

  @IsEmail({}, { message: 'Correo inválido' })
  correo!: string;

  @IsNotEmpty({ message: 'La contraseña es obligatoria' })
  password!: string;

}
