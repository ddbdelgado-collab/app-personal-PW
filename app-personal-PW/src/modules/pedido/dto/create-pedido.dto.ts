import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';

export class ProductoPedidoDto {
  @ApiProperty({ description: 'ID del producto' })
  @Type(() => Number)
  @IsInt({ message: 'El producto_id debe ser un número entero' })
  @IsPositive({ message: 'El producto_id debe ser positivo' })
  @IsNotEmpty({ message: 'El producto_id es requerido' })
  producto_id!: number;

  @ApiProperty({ description: 'Cantidad solicitada' })
  @Type(() => Number)
  @IsInt({ message: 'La cantidad debe ser un número entero' })
  @IsPositive({ message: 'La cantidad debe ser mayor a 0' })
  @IsNotEmpty({ message: 'La cantidad es requerida' })
  cantidad!: number;
}

export class CreatePedidoDto {
  @ApiProperty({ description: 'ID del cliente (id_usuario en tabla usuarios)' })
  @Type(() => Number)
  @IsInt({ message: 'El cliente_id debe ser un número entero' })
  @IsPositive({ message: 'El cliente_id debe ser positivo' })
  @IsNotEmpty({ message: 'El cliente_id es requerido' })
  cliente_id!: number;

  @ApiProperty({ description: 'Dirección de envío u observación', required: false })
  @IsString()
  @IsOptional()
  direccion_envio_texto?: string;

  @ApiProperty({ description: 'Listado de productos del pedido', type: [ProductoPedidoDto] })
  @IsArray({ message: 'productos debe ser un arreglo' })
  @ArrayMinSize(1, { message: 'Debe incluir al menos un producto en el pedido' })
  @ValidateNested({ each: true })
  @Type(() => ProductoPedidoDto)
  productos!: ProductoPedidoDto[];
}
