import { Component, OnInit, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { PedidoService } from '../../services/pedido.service';

@Component({
  selector: 'app-lista-pedido',
  templateUrl: './lista-pedido.component.html',
  styleUrl: './lista-pedido.component.css'
})
export class ListaPedidoComponent implements OnInit {

  private pedidoService = inject(PedidoService);
  private messageService = inject(MessageService);

  mostrar_pedido: boolean = false;
  detalle_pedido: any;
  loading: boolean = false;
  pedidos: any[] = [];

  ngOnInit(): void {
    this.getPedidos();
  }

  getPedidos() {
    this.loading = true;
    this.pedidoService.funListar().subscribe({
      next: (res: any) => {
        this.pedidos = Array.isArray(res) ? res : [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la lista de pedidos.'
        });
      }
    });
  }

  showDialogPedido(pedido: any) {
    this.mostrar_pedido = true;
    this.detalle_pedido = pedido;
  }
}
