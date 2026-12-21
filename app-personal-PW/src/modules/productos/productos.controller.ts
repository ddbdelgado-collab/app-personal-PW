import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Req,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProductosService } from './productos.service';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreateProductoDto } from './dto/create-producto.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { UpdateProductoDto } from './dto/update-producto.dto';
import type { Request, Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { basename, extname, join } from 'path';
import * as fs from 'fs';

@ApiTags('CRUD Productos')
@ApiBearerAuth()
@Controller('productos')
export class ProductosController {
  constructor(private productosService: ProductosService) {}

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Crear un nuevo Producto' })
  @ApiResponse({ status: 201, description: 'Registra nuevo producto' })
  @Post()
  create(@Body() createProductoDto: CreateProductoDto) {
    return this.productosService.create(createProductoDto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Obtener lista de Productos' })
  @ApiResponse({ status: 200, description: 'Retorna lista de productos' })
  @Get()
  funListar() {
    return this.productosService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('back')
  async backend(@Req() req: Request) {
    const builder = this.productosService
      .queryBuilder('productos')
      .leftJoinAndSelect('productos.categoria', 'categoria');

    // Filtro por búsqueda de nombre
    if (req.query.q) {
      builder.andWhere('productos.nombre ILIKE :q', { q: `%${req.query.q}%` });
    }

    // Filtro opcional por categoría
    const rawCategoriaId = (req.query.categoriaId ?? req.query.id_categoria) as string | undefined;
    if (rawCategoriaId) {
      const categoriaId = parseInt(rawCategoriaId, 10);
      if (!isNaN(categoriaId)) {
        builder.andWhere('productos.id_categoria = :categoriaId', { categoriaId });
      }
    }

    // Ordenación por precio (asc o desc)
    const sort: any = req.query.sort;
    if (sort) {
      builder.orderBy('productos.precio', sort.toUpperCase());
    } else {
      builder.orderBy('productos.id_producto', 'ASC');
    }

    // Paginación
    const page: number = parseInt(req.query.page as any) || 1;
    const limit = parseInt(req.query.limit as any) || 10;

    builder.offset((page - 1) * limit).limit(limit);

    const total = await builder.getCount();

    return {
      data: await builder.getMany(),
      total,
      page,
      last_page: Math.ceil(total / limit),
    };
  }

  @Get('file/:img')
  getArchivoFile(@Param('img') imagen: string, @Res() res: Response) {
    const safeName = basename(imagen || '');
    const filePath = join(process.cwd(), 'files', safeName);
    if (!safeName || !fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Imagen no encontrada' });
    }
    return res.sendFile(safeName, { root: 'files' });
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Obtener un producto por ID' })
  @ApiResponse({ status: 200, description: 'Retorna el producto solicitado' })
  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.productosService.findOne(Number(id));
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Actualizar un producto (PATCH)' })
  @ApiResponse({ status: 200, description: 'Actualiza un producto' })
  @Patch(':id')
  funActualizarPatch(@Param('id') id: number, @Body() producto: UpdateProductoDto) {
    return this.productosService.update(Number(id), producto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Actualizar un producto (PUT)' })
  @ApiResponse({ status: 200, description: 'Actualiza un producto' })
  @Put(':id')
  funActualizar(@Param('id') id: number, @Body() producto: UpdateProductoDto) {
    return this.productosService.update(Number(id), producto);
  }

  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Eliminar un producto' })
  @ApiResponse({ status: 200, description: 'Elimina un producto' })
  @Delete(':id')
  funEliminar(@Param('id') id: number) {
    return this.productosService.remove(Number(id));
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/actualizar-img')
  @UseInterceptors(
    FileInterceptor('imagen', {
      storage: diskStorage({
        destination: (_req, _file, callback) => {
          const uploadDir = './files';
          if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
          }
          callback(null, uploadDir);
        },
        filename: (_req, file, callback) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 9);
          const ext = extname(file.originalname);
          const filename = `${file.originalname}-${uniqueSuffix}${ext}`;
          callback(null, filename);
        },
      }),
      limits: {
        fileSize: 1024 * 1024 * 4,
      },
      fileFilter: (_req, file, callback) => {
        const ext = extname(file.originalname || '').toLowerCase();
        const isExtValid = /\.(png|jpeg|jpg)$/i.test(ext);
        const isMimeValid = /^image\/(png|jpeg|jpg)$/i.test(file.mimetype || '');
        if (!isExtValid || !isMimeValid) {
          return callback(
            new BadRequestException('Tipo de archivo no permitido. Solo se aceptan imágenes PNG, JPG o JPEG.'),
            false,
          );
        }
        callback(null, true);
      },
    }),
  )
  uploadFile(@UploadedFile() file: Express.Multer.File, @Param() params: any) {
    if (!file) {
      throw new BadRequestException('Debe adjuntar una imagen válida (PNG, JPG o JPEG, máx. 4 MB).');
    }
    return this.productosService.uploadImagen(file, params.id);
  }
}
