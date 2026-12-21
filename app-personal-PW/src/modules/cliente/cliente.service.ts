import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Usuarios } from '../usuarios/entities/usuario.entity';
import { ILike, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ClienteService {
  constructor(
    @InjectRepository(Usuarios)
    private readonly clienteRepository: Repository<Usuarios>,
  ) {}

  private mapCliente(usuario: Usuarios) {
    return {
      id_usuario: usuario.id_usuario,
      email: usuario.cedula,
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      telefono: usuario.telefono,
      rol: usuario.rol,
      activo: usuario.activo,
      email1: usuario.email1,
    };
  }

  async create(createClienteDto: CreateClienteDto) {
    const nuevoCliente = new Usuarios();
    nuevoCliente.cedula = createClienteDto.email.trim();
    nuevoCliente.nombre = createClienteDto.nombre.trim();
    nuevoCliente.apellido = createClienteDto.apellido.trim();
    nuevoCliente.telefono = createClienteDto.telefono.trim();
    nuevoCliente.rol = createClienteDto.rol?.trim() || 'cliente';
    nuevoCliente.activo = createClienteDto.activo ?? true;
    if (createClienteDto.email1 !== undefined) {
      nuevoCliente.email1 = createClienteDto.email1.trim();
    }

    const rawPassword = createClienteDto.password_hash?.trim() || createClienteDto.email.trim();
    nuevoCliente.password_hash = rawPassword.startsWith('$2b$')
      ? rawPassword
      : await bcrypt.hash(rawPassword, 10);

    const saved = await this.clienteRepository.save(nuevoCliente);
    return this.mapCliente(saved);
  }

  async findAll() {
    const clientes = await this.clienteRepository.find({
      order: { id_usuario: 'DESC' },
    });
    return clientes.map((c) => this.mapCliente(c));
  }

  async buscar(q: string) {
    const term = (q || '').trim();
    if (!term) {
      return null;
    }

    const encontrado = await this.clienteRepository.findOne({
      where: [
        { cedula: ILike(`%${term}%`) },
        { nombre: ILike(`%${term}%`) },
        { apellido: ILike(`%${term}%`) },
        { telefono: ILike(`%${term}%`) },
        { email1: ILike(`%${term}%`) },
      ],
    });

    return encontrado ? this.mapCliente(encontrado) : null;
  }

  async findOne(id: number) {
    const cliente = await this.clienteRepository.findOne({
      where: { id_usuario: id },
    });
    return cliente ? this.mapCliente(cliente) : null;
  }

  async update(id: number, updateClienteDto: UpdateClienteDto) {
    const datosActualizar: Partial<Usuarios> = {};
    if (updateClienteDto.email !== undefined) datosActualizar.cedula = updateClienteDto.email.trim();
    if (updateClienteDto.nombre !== undefined) datosActualizar.nombre = updateClienteDto.nombre.trim();
    if (updateClienteDto.apellido !== undefined) datosActualizar.apellido = updateClienteDto.apellido.trim();
    if (updateClienteDto.telefono !== undefined) datosActualizar.telefono = updateClienteDto.telefono.trim();
    if (updateClienteDto.rol !== undefined) datosActualizar.rol = updateClienteDto.rol.trim();
    if (updateClienteDto.activo !== undefined) datosActualizar.activo = updateClienteDto.activo;
    if (updateClienteDto.email1 !== undefined) datosActualizar.email1 = updateClienteDto.email1.trim();
    if (updateClienteDto.password_hash) {
      datosActualizar.password_hash = updateClienteDto.password_hash.startsWith('$2b$')
        ? updateClienteDto.password_hash
        : await bcrypt.hash(updateClienteDto.password_hash, 10);
    }

    await this.clienteRepository.update({ id_usuario: id }, datosActualizar);
    return this.findOne(id);
  }

  async remove(id: number) {
    try {
      return await this.clienteRepository.delete({ id_usuario: id });
    } catch (error: any) {
      if (error?.code === '23503') {
        throw new BadRequestException(
          'No se puede eliminar este cliente porque tiene pedidos u órdenes asociadas.',
        );
      }
      throw error;
    }
  }
}
