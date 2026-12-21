import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { PedidoService } from './pedido.service';
import { CreatePedidoDto } from './dto/create-pedido.dto';

@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@ApiTags('pedido')
@Controller('pedido')
export class PedidoController {
  constructor(private readonly pedidoService: PedidoService) {}

  @ApiOperation({ summary: 'Listar todos los pedidos con cliente y productos' })
  @ApiResponse({ status: 200, description: 'Retorna la lista de pedidos ordenados del más reciente al más antiguo' })
  @Get()
  findAll() {
    return this.pedidoService.findAll();
  }

  @ApiOperation({ summary: 'Obtener detalle de un pedido por ID' })
  @ApiResponse({ status: 200, description: 'Retorna el pedido con sus relaciones' })
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.pedidoService.findOne(+id);
  }

  @ApiOperation({ summary: 'Crear un nuevo pedido y descontar stock' })
  @ApiResponse({ status: 201, description: 'Registra el pedido y sus detalles en una transacción' })
  @Post()
  create(@Body() createPedidoDto: CreatePedidoDto) {
    return this.pedidoService.create(createPedidoDto);
  }
}
