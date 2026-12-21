import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { Ordenes } from '../ordenes/entities/orden.entity';
import { DetallesOrden } from '../detalles_ordenes/entities/detalles_orden.entity';
import { Usuarios } from '../usuarios/entities/usuario.entity';
import { Productos } from '../productos/entities/producto.entity';
import { CreatePedidoDto } from './dto/create-pedido.dto';

@Injectable()
export class PedidoService {
  constructor(
    @InjectRepository(Ordenes)
    private readonly ordenesRepository: Repository<Ordenes>,
    private readonly dataSource: DataSource,
  ) {}

  private mapPedido(orden: Ordenes) {
    const usuario = orden.usuario;
    const detalles = orden.detalles || [];
    return {
      id: orden.id_orden,
      fecha: orden.fecha_orden,
      total: Number(orden.total),
      estado: orden.estado,
      direccion_envio_texto: orden.direccion_envio_texto,
      cliente: usuario
        ? {
            id_usuario: usuario.id_usuario,
            email: usuario.cedula,
            nombre: usuario.nombre,
            apellido: usuario.apellido,
            nombre_completo: `${usuario.nombre} ${usuario.apellido}`.trim(),
            telefono: usuario.telefono,
            email1: usuario.email1,
            rol: usuario.rol,
          }
        : null,
      productos: detalles.map((det) => ({
        id: det.producto?.id_producto ?? det.id_detalle,
        nombre: det.producto?.nombre ?? 'Producto',
        precio: Number(det.precio_unitario),
        cantidad: det.cantidad,
        subtotal: Number(det.precio_unitario) * det.cantidad,
      })),
    };
  }

  async create(createPedidoDto: CreatePedidoDto) {
    const ordenCreadaId = await this.dataSource.transaction(async (manager) => {
      const usuariosRepo = manager.getRepository(Usuarios);
      const productosRepo = manager.getRepository(Productos);
      const ordenesRepo = manager.getRepository(Ordenes);
      const detallesRepo = manager.getRepository(DetallesOrden);

      const cliente = await usuariosRepo.findOne({
        where: { id_usuario: Number(createPedidoDto.cliente_id) },
      });

      if (!cliente) {
        throw new NotFoundException('El cliente seleccionado no existe en la base de datos.');
      }

      if (!createPedidoDto.productos || createPedidoDto.productos.length === 0) {
        throw new BadRequestException('Debe agregar al menos un producto para generar el pedido.');
      }

      // Agrupar cantidades si algún producto se repite
      const cantidadesPorProducto = new Map<number, number>();
      for (const item of createPedidoDto.productos) {
        const prodId = Number(item.producto_id);
        const cant = Number(item.cantidad);
        if (!prodId || cant <= 0) {
          throw new BadRequestException('Todos los productos deben tener un ID y cantidad válidos.');
        }
        cantidadesPorProducto.set(prodId, (cantidadesPorProducto.get(prodId) || 0) + cant);
      }

      const itemsValidados: { producto: Productos; cantidad: number }[] = [];
      let totalCalculado = 0;

      for (const [prodId, cantidad] of cantidadesPorProducto.entries()) {
        const producto = await productosRepo.findOne({
          where: { id_producto: prodId },
        });

        if (!producto) {
          throw new NotFoundException(`El producto con ID #${prodId} no existe.`);
        }

        if (producto.stock < cantidad) {
          throw new BadRequestException(
            `Stock insuficiente para "${producto.nombre}". Disponible: ${producto.stock}, solicitado: ${cantidad}.`,
          );
        }

        totalCalculado += Number(producto.precio) * cantidad;
        itemsValidados.push({ producto, cantidad });
      }

      const nuevaOrden = new Ordenes();
      nuevaOrden.total = Number(totalCalculado.toFixed(2));
      nuevaOrden.estado = 'pendiente';
      nuevaOrden.direccion_envio_texto =
        createPedidoDto.direccion_envio_texto?.trim() || 'Retiro en tienda';
      nuevaOrden.usuario = cliente;

      const ordenGuardada = await ordenesRepo.save(nuevaOrden);

      for (const { producto, cantidad } of itemsValidados) {
        const detalle = new DetallesOrden();
        detalle.orden = ordenGuardada;
        detalle.producto = producto;
        detalle.cantidad = cantidad;
        detalle.precio_unitario = producto.precio;
        await detallesRepo.save(detalle);

        producto.stock -= cantidad;
        await productosRepo.save(producto);
      }

      return ordenGuardada.id_orden;
    });

    return this.findOne(ordenCreadaId);
  }

  async findAll() {
    const ordenes = await this.ordenesRepository.find({
      relations: {
        usuario: true,
        detalles: {
          producto: true,
        },
      },
      order: {
        fecha_orden: 'DESC',
        id_orden: 'DESC',
      },
    });
    return ordenes.map((o) => this.mapPedido(o));
  }

  async findOne(id: number) {
    const orden = await this.ordenesRepository.findOne({
      where: { id_orden: id },
      relations: {
        usuario: true,
        detalles: {
          producto: true,
        },
      },
    });
    if (!orden) {
      throw new NotFoundException(`Pedido #${id} no encontrado.`);
    }
    return this.mapPedido(orden);
  }
}
