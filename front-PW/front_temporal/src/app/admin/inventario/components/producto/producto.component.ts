import { Component, inject } from '@angular/core';
import { ProductoService } from '../../services/producto.service';
import { UploadEvent } from 'primeng/fileupload';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.component.html',
  styleUrls: ['./producto.component.css']
})
export class ProductoComponent {

  private productoService = inject(ProductoService);

  loading: boolean = false;
  totalRecords!: number;
  buscador: string = '';
  visible: boolean = false;
  producto_id: number = -1;

  categorias: any = [
    { name: 'Ropa Dama', code: 'RD' },
    { name: 'Ropa Caballero', code: 'RC' },
    { name: 'Herramientas', code: 'He' },
    { name: 'Tecnología', code: 'Tec' },
    { name: 'Hogar', code: 'Hgr' }
  ];

  products: any[] = [];
  cols: any[] = [];

  constructor(){
    this.productoService.funListar2().subscribe(
      (res: any) => {
        this.products = res.data;
      }
    );
  }

  loadProducts(event: any) {
    let page = (event.first / event.rows) + 1;
    this.listar(page, event.rows);
    console.log(event);
  }

  listar(page: number = 1, limit: number = 10, q = '') {
    this.productoService.funListar2(page, limit, q).subscribe(
      (res: any) => {
        this.products = res.data;
        this.totalRecords = res.total;
        this.loading = false;
      }
    );
  }

  buscar(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      this.listar();
    } else if (this.buscador === '') {
      this.listar();
    }
  }

  openDialogImagen(id: number) {
    this.visible = true;
    this.producto_id = id;
  }

  openNew(){

  }

  editProduct(product: any) {

  }

  deleteProduct(product: any) {

  }

  uploadedFiles: any[] = [];
  subirImagen(event: any) {
    console.log(event.files[0]);
    let formData = new FormData();
    formData.append('imagen', event.files[0]);

    this.productoService.actualizarImagen(formData, this.producto_id).subscribe(
      (res: any) => {
        console.log(res);
      }
    );
  }  
}

