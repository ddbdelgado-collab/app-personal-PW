import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { FileUpload } from 'primeng/fileupload';
import { ProductoService } from '../../services/producto.service';
import { CategoriaService } from '../../services/categoria.service';
import { environment } from '../../../../../environments/environment.development';

@Component({
  selector: 'app-producto',
  templateUrl: './producto.component.html',
  styleUrls: ['./producto.component.css']
})
export class ProductoComponent implements OnInit {

  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private fb = inject(FormBuilder);

  @ViewChild('fileUpload') fileUpload?: FileUpload;

  baseUrl = environment.urlServidor;

  loading: boolean = false;
  totalRecords: number = 0;
  first: number = 0;
  rows: number = 10;
  currentPage: number = 1;

  buscador: string = '';
  categoriaSeleccionada: number | null = null;
  categorias: any[] = [];

  products: any[] = [];
  cols: any[] = [
    { field: 'id_producto', header: 'ID' },
    { field: 'nombre', header: 'Nombre' },
    { field: 'precio', header: 'Precio' },
    { field: 'stock', header: 'Stock' }
  ];

  // Modal Crear / Editar Producto
  productDialog: boolean = false;
  productoEditandoId: number | null = null;
  submitted: boolean = false;
  guardandoProducto: boolean = false;
  productoForm: FormGroup;

  // Modal Imagen
  visible: boolean = false;
  producto_id: number = -1;
  uploadedFiles: any[] = [];
  subiendoImagen: boolean = false;

  constructor() {
    this.productoForm = this.fb.group({
      nombre: ['', [Validators.required]],
      descripcion: ['', [Validators.required]],
      precio: [null, [Validators.required, Validators.min(0.01)]],
      stock: [0, [Validators.required, Validators.min(0)]],
      id_categoria: [null, [Validators.required]]
    });
  }

  ngOnInit(): void {
    this.cargarCategorias();
  }

  get f() {
    return this.productoForm.controls;
  }

  cargarCategorias() {
    this.categoriaService.funListar().subscribe({
      next: (res: any) => {
        this.categorias = Array.isArray(res) ? res : [];
      },
      error: () => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudieron cargar las categorías.'
        });
      }
    });
  }

  loadProductos(event: any) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
    const page = Math.floor(this.first / this.rows) + 1;
    this.listar(page, this.rows);
  }

  listar(page = 1, limit = this.rows) {
    this.loading = true;
    this.currentPage = page;
    this.productoService.funListar(page, limit, this.buscador, this.categoriaSeleccionada).subscribe({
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
          detail: 'No se pudo cargar la lista de productos.'
        });
      }
    });
  }

  filtrarPorCategoria() {
    this.first = 0;
    this.listar(1, this.rows);
  }

  buscar(event: KeyboardEvent) {
    if (event.key === 'Enter' || this.buscador === '') {
      this.first = 0;
      this.listar(1, this.rows);
    }
  }

  openNew() {
    this.productoEditandoId = null;
    this.submitted = false;
    this.productoForm.reset({
      nombre: '',
      descripcion: '',
      precio: null,
      stock: 0,
      id_categoria: null
    });
    this.productDialog = true;
  }

  editProduct(product: any) {
    this.productoEditandoId = product.id_producto;
    this.submitted = false;
    this.productoForm.patchValue({
      nombre: product.nombre ?? '',
      descripcion: product.descripcion ?? '',
      precio: product.precio !== null && product.precio !== undefined ? Number(product.precio) : null,
      stock: product.stock !== null && product.stock !== undefined ? Number(product.stock) : 0,
      id_categoria: product.id_categoria ?? product.categoria?.id_categoria ?? null
    });
    this.productDialog = true;
  }

  cerrarDialogProducto() {
    this.productDialog = false;
    this.submitted = false;
  }

  guardarProducto() {
    this.submitted = true;
    if (this.productoForm.invalid) {
      this.productoForm.markAllAsTouched();
      return;
    }

    const raw = this.productoForm.value;
    const payload = {
      nombre: String(raw.nombre).trim(),
      descripcion: String(raw.descripcion).trim(),
      precio: Number(raw.precio),
      stock: Number(raw.stock),
      id_categoria: Number(raw.id_categoria)
    };

    this.guardandoProducto = true;

    if (this.productoEditandoId !== null) {
      this.productoService.funModificar(this.productoEditandoId, payload).subscribe({
        next: () => {
          this.guardandoProducto = false;
          this.productDialog = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Actualizado',
            detail: 'Producto actualizado correctamente.'
          });
          this.listar(this.currentPage, this.rows);
        },
        error: (err) => {
          this.guardandoProducto = false;
          const msg = err?.error?.message;
          this.messageService.add({
            severity: 'error',
            summary: 'Error al actualizar',
            detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo actualizar el producto.')
          });
        }
      });
    } else {
      this.productoService.funGuardar(payload).subscribe({
        next: () => {
          this.guardandoProducto = false;
          this.productDialog = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Registrado',
            detail: 'Producto creado correctamente.'
          });
          this.first = 0;
          this.listar(1, this.rows);
        },
        error: (err) => {
          this.guardandoProducto = false;
          const msg = err?.error?.message;
          this.messageService.add({
            severity: 'error',
            summary: 'Error al registrar',
            detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo crear el producto.')
          });
        }
      });
    }
  }

  deleteProduct(product: any) {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar el producto "${product.nombre}"?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.productoService.funEliminar(product.id_producto).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'Producto eliminado correctamente.'
            });
            this.listar(this.currentPage, this.rows);
          },
          error: (err) => {
            const msg = err?.error?.message;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo eliminar el producto.')
            });
          }
        });
      }
    });
  }

  openDialogImagen(id: number) {
    this.visible = true;
    this.producto_id = id;
    this.uploadedFiles = [];
    this.fileUpload?.clear();
  }

  subirImagen(event: any) {
    const file: File = event.files?.[0];
    if (!file) {
      return;
    }

    const tiposPermitidos = ['image/png', 'image/jpeg', 'image/jpg'];
    if (!tiposPermitidos.includes(file.type)) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Formato no permitido',
        detail: 'Solo se permiten imágenes en formato PNG, JPG o JPEG.'
      });
      return;
    }

    if (file.size > 1024 * 1024 * 4) {
      this.messageService.add({
        severity: 'warn',
        summary: 'Archivo demasiado grande',
        detail: 'La imagen no puede superar los 4 MB.'
      });
      return;
    }

    const formData = new FormData();
    formData.append('imagen', file);

    this.subiendoImagen = true;
    this.productoService.actualizarImagen(formData, this.producto_id).subscribe({
      next: () => {
        this.subiendoImagen = false;
        this.fileUpload?.clear();
        this.visible = false;
        this.producto_id = -1;
        this.messageService.add({
          severity: 'success',
          summary: 'Imagen actualizada',
          detail: 'La imagen del producto se actualizó correctamente.'
        });
        this.listar(this.currentPage, this.rows);
      },
      error: (err) => {
        this.subiendoImagen = false;
        const msg = err?.error?.message;
        this.messageService.add({
          severity: 'error',
          summary: 'Error al subir imagen',
          detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'Verifique que el archivo sea PNG/JPG y menor a 4 MB.')
        });
      }
    });
  }
}
