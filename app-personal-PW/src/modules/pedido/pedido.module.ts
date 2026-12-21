import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PedidoController } from './pedido.controller';
import { PedidoService } from './pedido.service';
import { Ordenes } from '../ordenes/entities/orden.entity';
import { DetallesOrden } from '../detalles_ordenes/entities/detalles_orden.entity';
import { Usuarios } from '../usuarios/entities/usuario.entity';
import { Productos } from '../productos/entities/producto.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Ordenes, DetallesOrden, Usuarios, Productos])],
  controllers: [PedidoController],
  providers: [PedidoService],
})
export class PedidoModule {}
