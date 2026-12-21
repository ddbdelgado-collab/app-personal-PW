import { Component, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { ProductoService } from '../../../inventario/services/producto.service';
import { ClienteService } from '../../services/cliente.service';
import { PedidoService } from '../../services/pedido.service';
import { environment } from '../../../../../environments/environment.development';

@Component({
  selector: 'app-nuevo-pedido',
  templateUrl: './nuevo-pedido.component.html',
  styleUrl: './nuevo-pedido.component.css'
})
export class NuevoPedidoComponent {

  private productoService = inject(ProductoService);
  private clienteService = inject(ClienteService);
  private pedidoService = inject(PedidoService);
  private messageService = inject(MessageService);

  baseUrl = environment.urlServidor;

  carrito: any[] = [];
  loading: boolean = false;
  totalRecords: number = 0;
  currentPage: number = 1;
  rows: number = 10;
  buscador: string = '';
  visible: boolean = false;
  producto_id: number = -1;
  products: any[] = [];
  cols: any[] = [];
  uploadedFiles: any[] = [];
  buscar_cliente: string = '';
  cliente: any = { rol: 'cliente', activo: true };
  cliente_seleccionado: any = {};
  visible_nuevoCliente: boolean = false;
  submitted: boolean = false;
  guardandoCliente: boolean = false;
  generandoPedido: boolean = false;

  loadProductos(event: any) {
    this.rows = event.rows || 10;
    const page = Math.floor((event.first || 0) / this.rows) + 1;
    this.listar(page, this.rows);
  }

  listar(page = 1, limit = this.rows) {
    this.loading = true;
    this.currentPage = page;
    this.productoService.funListar(page, limit, this.buscador).subscribe({
      next: (res: any) => {
        this.products = res.data || [];
        this.totalRecords = res.total || 0;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar los productos.'
        });
      }
    });
  }

  buscar(event: KeyboardEvent) {
    if (event.key === 'Enter' || this.buscador === '') {
      this.listar(1, this.rows);
    }
  }

  addcarrito(prod: any) {
    if (!prod.stock || prod.stock <= 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Sin stock',
        detail: `El producto "${prod.nombre}" no tiene stock disponible.`
      });
      return;
    }

    const item = {
      producto_id: prod.id_producto,
      nombre: prod.nombre,
      precio: Number(prod.precio),
      cantidad: 1,
      stock: Number(prod.stock)
    };
    let sw = 0;
    for (let pos = 0; pos < this.carrito.length; pos++) {
      const element = this.carrito[pos];
      if (element.producto_id == item.producto_id) {
        this.aumentarCantidad(this.carrito[pos]);
        sw = 1;
      }
    }
    if (sw != 1) {
      this.carrito.push(item);
    }
  }

  quitarCarrito(prod: any) {
    const pos = this.carrito.indexOf(prod);
    if (pos >= 0) {
      this.carrito.splice(pos, 1);
    }
  }

  aumentarCantidad(prod: any) {
    if (prod.cantidad < prod.stock) {
      prod.cantidad++;
    }
  }

  reducirCantidad(prod: any) {
    if (prod.cantidad > 1) {
      prod.cantidad--;
    }
  }

  calcularTotal(): number {
    return this.carrito.reduce(
      (acc, item) => acc + Number(item.precio || 0) * Number(item.cantidad || 0),
      0
    );
  }

  nuevoClienteDialog() {
    this.submitted = false;
    this.cliente = {
      email: '',
      nombre: '',
      apellido: '',
      telefono: '',
      email1: '',
      rol: 'cliente',
      activo: true
    };
    this.visible_nuevoCliente = true;
  }

  guardarCliente() {
    this.submitted = true;
    if (!this.cliente.email || !this.cliente.nombre || !this.cliente.apellido || !this.cliente.telefono) {
      return;
    }

    const payload: any = {
      email: this.cliente.email.trim(),
      nombre: this.cliente.nombre.trim(),
      apellido: this.cliente.apellido.trim(),
      telefono: this.cliente.telefono.trim(),
      rol: (this.cliente.rol || 'cliente').trim(),
      activo: this.cliente.activo ?? true
    };
    if (this.cliente.email1?.trim()) {
      payload.email1 = this.cliente.email1.trim();
    }

    this.guardandoCliente = true;
    this.clienteService.funGuardar(payload).subscribe({
      next: (res: any) => {
        this.guardandoCliente = false;
        this.cliente_seleccionado = res;
        this.visible_nuevoCliente = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Cliente registrado',
          detail: `${res.nombre} ${res.apellido} ha sido seleccionado.`
        });
      },
      error: (err) => {
        this.guardandoCliente = false;
        const msg = err?.error?.message;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al guardar cliente',
          detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo registrar el cliente.')
        });
      }
    });
  }

  buscarCliente(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      if (!this.buscar_cliente.trim()) {
        this.cliente_seleccionado = {};
        return;
      }
      this.clienteService.buscarCliente(this.buscar_cliente).subscribe({
        next: (res: any) => {
          if (res && res.id_usuario) {
            this.cliente_seleccionado = res;
          } else {
            this.cliente_seleccionado = {};
            this.messageService.add({
              severity: 'info',
              summary: 'Sin resultados',
              detail: 'No se encontró ningún cliente con ese criterio.'
            });
          }
        },
        error: () => {
          this.messageService.add({
            severity: 'error',
            summary: 'Error',
            detail: 'Error al buscar el cliente.'
          });
        }
      });
    }
  }

  generarPedido() {
    if (!this.cliente_seleccionado?.id_usuario) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Cliente requerido',
        detail: 'Seleccione o registre un cliente antes de generar el pedido.'
      });
      return;
    }
    if (this.carrito.length === 0) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Carrito vacío',
        detail: 'Agregue al menos un producto al carrito.'
      });
      return;
    }

    const pedido = {
      cliente_id: Number(this.cliente_seleccionado.id_usuario),
      productos: this.carrito.map((item) => ({
        producto_id: Number(item.producto_id),
        cantidad: Number(item.cantidad)
      }))
    };

    this.generandoPedido = true;
    this.pedidoService.funGuardar(pedido).subscribe({
      next: (res: any) => {
        this.generandoPedido = false;
        this.messageService.add({
          severity: 'success',
          summary: 'Pedido generado',
          detail: res?.id
            ? `Pedido #${res.id} registrado correctamente.`
            : 'El pedido se registró correctamente.'
        });
        this.carrito = [];
        this.cliente_seleccionado = {};
        this.buscar_cliente = '';
        this.listar(this.currentPage, this.rows);
      },
      error: (err) => {
        this.generandoPedido = false;
        const msg = err?.error?.message;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al generar pedido',
          detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo registrar el pedido.')
        });
      }
    });
  }
}
