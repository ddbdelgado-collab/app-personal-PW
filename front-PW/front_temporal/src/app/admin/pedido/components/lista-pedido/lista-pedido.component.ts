import { Component } from '@angular/core';

@Component({
  selector: 'app-lista-pedido',
  templateUrl: './lista-pedido.component.html',
  styleUrl: './lista-pedido.component.css'
})
export class ListaPedidoComponent {

  mostrar_pedido: boolean = false;
  detalle_pedido: any;

  pedidos: any[] = [
    {
      id: 3,
      fecha: '2024-01-01',
      cliente: {
        nombre_completo: 'Raul Paez',
        dni: 123456789,
        telefono: 22333456
      },
      productos: [
        {
          id: 2,
          cantidad: 2
        },
        {
          id: 5,
          cantidad: 1
        }
      ]
    },
    {
      id: 5,
      fecha: '2024-01-04',
      cliente: {
        nombre_completo: 'Mayra Tello',
        dni: 99999999,
        telefono: 22222222
      },
      productos: [
        {
          id: 3,
          nombre: 'monitor',
          cantidad: 22
        },
        {
          id: 15,
          cantidad: 11
        }
      ]
    }
  ];

  getPedidos() {}

  showDialogPedido(pedido: any) {
    this.mostrar_pedido = true;
    this.detalle_pedido = pedido;
  }
}
