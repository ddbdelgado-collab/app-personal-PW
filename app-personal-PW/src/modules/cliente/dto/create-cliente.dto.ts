import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class CreateClienteDto {
  @ApiProperty({ description: 'Email o cédula (columna email en tabla usuarios)' })
  @IsString()
  @IsNotEmpty({ message: 'El campo email es requerido' })
  email!: string;

  @ApiProperty({ description: 'Contraseña (opcional, se genera automáticamente si no se envía)', required: false })
  @IsString()
  @IsOptional()
  password_hash?: string;

  @ApiProperty({ description: 'Nombre del cliente' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es requerido' })
  nombre!: string;

  @ApiProperty({ description: 'Apellido del cliente' })
  @IsString()
  @IsNotEmpty({ message: 'El apellido es requerido' })
  apellido!: string;

  @ApiProperty({ description: 'Teléfono del cliente' })
  @IsString()
  @IsNotEmpty({ message: 'El teléfono es requerido' })
  telefono!: string;

  @ApiProperty({ description: 'Rol del usuario (máx. 20 caracteres)', required: false, default: 'cliente' })
  @IsString()
  @MaxLength(20, { message: 'El rol no puede superar los 20 caracteres' })
  @IsOptional()
  rol?: string;

  @ApiProperty({ description: 'Estado activo del cliente', required: false, default: true })
  @IsBoolean()
  @IsOptional()
  activo?: boolean;

  @ApiProperty({ description: 'Correo electrónico secundario (columna email1)', required: false })
  @IsString()
  @MaxLength(100, { message: 'El correo secundario no puede superar los 100 caracteres' })
  @IsOptional()
  email1?: string;
}
