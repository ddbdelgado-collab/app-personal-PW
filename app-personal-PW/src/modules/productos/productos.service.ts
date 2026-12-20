import { Injectable } from '@nestjs/common';
import { CreateProductoDto } from './dto/create-producto.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Productos } from './entities/producto.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(Productos)
    private productosRepository: Repository<Productos>,
  ) {}

  queryBuilder(alias: string) {
    return this.productosRepository.createQueryBuilder(alias);
  }

  async create(createProductoDto: CreateProductoDto) {
    const saved = await this.productosRepository.save(createProductoDto);
    return this.findOne(saved.id_producto);
  }

  async findAll() {
    return await this.productosRepository.find({ relations: { categoria: true } });
  }

  async uploadImagen(file: Express.Multer.File, id: any) {
    const idProducto = Number(id);
    await this.productosRepository.update({ id_producto: idProducto }, { imagen_url: file.filename });
    return this.findOne(idProducto);
  }

  findOne(id: number) {
    return this.productosRepository.findOne({
      where: {
        id_producto: id,
      },
      relations: { categoria: true },
    });
  }

  async update(id: number, updateProductoDto: UpdateProductoDto) {
    await this.productosRepository.update({ id_producto: id }, updateProductoDto);
    return this.findOne(id);
  }

  remove(id: number) {
    return this.productosRepository.delete({ id_producto: id });
  }
}
