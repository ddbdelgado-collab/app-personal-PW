import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ConfirmationService, MessageService } from 'primeng/api';
import { ClienteService } from '../../pedido/services/cliente.service';

@Component({
  selector: 'app-cliente',
  templateUrl: './cliente.component.html',
  styleUrl: './cliente.component.css'
})
export class ClienteComponent implements OnInit {

  private clienteService = inject(ClienteService);
  private messageService = inject(MessageService);
  private confirmationService = inject(ConfirmationService);
  private fb = inject(FormBuilder);

  clientes: any[] = [];
  clientesFiltrados: any[] = [];
  loading: boolean = false;
  buscador: string = '';

  clienteDialog: boolean = false;
  clienteEditandoId: number | null = null;
  submitted: boolean = false;
  guardando: boolean = false;
  clienteForm: FormGroup;

  constructor() {
    this.clienteForm = this.fb.group({
      email: ['', [Validators.required]],
      nombre: ['', [Validators.required]],
      apellido: ['', [Validators.required]],
      telefono: ['', [Validators.required]],
      email1: ['', [Validators.maxLength(100)]],
      rol: ['cliente', [Validators.maxLength(20)]],
      activo: [true]
    });
  }

  ngOnInit(): void {
    this.listarClientes();
  }

  get f() {
    return this.clienteForm.controls;
  }

  listarClientes() {
    this.loading = true;
    this.clienteService.funListar().subscribe({
      next: (res: any) => {
        this.clientes = Array.isArray(res) ? res : [];
        this.aplicarFiltro();
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: 'No se pudo cargar la lista de clientes.'
        });
      }
    });
  }

  aplicarFiltro() {
    const q = this.buscador.trim().toLowerCase();
    if (!q) {
      this.clientesFiltrados = [...this.clientes];
      return;
    }
    this.clientesFiltrados = this.clientes.filter((c) => {
      const campos = [c.email, c.nombre, c.apellido, c.telefono, c.email1, c.rol]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return campos.includes(q);
    });
  }

  openNew() {
    this.clienteEditandoId = null;
    this.submitted = false;
    this.clienteForm.reset({
      email: '',
      nombre: '',
      apellido: '',
      telefono: '',
      email1: '',
      rol: 'cliente',
      activo: true
    });
    this.clienteDialog = true;
  }

  editCliente(cliente: any) {
    this.clienteEditandoId = cliente.id_usuario;
    this.submitted = false;
    this.clienteForm.patchValue({
      email: cliente.email ?? '',
      nombre: cliente.nombre ?? '',
      apellido: cliente.apellido ?? '',
      telefono: cliente.telefono ?? '',
      email1: cliente.email1 ?? '',
      rol: cliente.rol ?? 'cliente',
      activo: cliente.activo ?? true
    });
    this.clienteDialog = true;
  }

  cerrarDialog() {
    this.clienteDialog = false;
    this.submitted = false;
  }

  guardarCliente() {
    this.submitted = true;
    if (this.clienteForm.invalid) {
      this.clienteForm.markAllAsTouched();
      return;
    }

    const raw = this.clienteForm.value;
    const payload: any = {
      email: String(raw.email).trim(),
      nombre: String(raw.nombre).trim(),
      apellido: String(raw.apellido).trim(),
      telefono: String(raw.telefono).trim(),
      rol: String(raw.rol || 'cliente').trim(),
      activo: Boolean(raw.activo)
    };
    if (raw.email1 && String(raw.email1).trim()) {
      payload.email1 = String(raw.email1).trim();
    } else if (this.clienteEditandoId !== null) {
      payload.email1 = '';
    }

    this.guardando = true;

    if (this.clienteEditandoId !== null) {
      this.clienteService.funModificar(this.clienteEditandoId, payload).subscribe({
        next: () => {
          this.guardando = false;
          this.clienteDialog = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Actualizado',
            detail: 'Cliente actualizado correctamente.'
          });
          this.listarClientes();
        },
        error: (err) => {
          this.guardando = false;
          const msg = err?.error?.message;
          this.messageService.add({
            severity: 'error',
            summary: 'Error al actualizar',
            detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo actualizar el cliente.')
          });
        }
      });
    } else {
      this.clienteService.funGuardar(payload).subscribe({
        next: () => {
          this.guardando = false;
          this.clienteDialog = false;
          this.messageService.add({
            severity: 'success',
            summary: 'Registrado',
            detail: 'Cliente creado correctamente.'
          });
          this.listarClientes();
        },
        error: (err) => {
          this.guardando = false;
          const msg = err?.error?.message;
          this.messageService.add({
            severity: 'error',
            summary: 'Error al registrar',
            detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo crear el cliente.')
          });
        }
      });
    }
  }

  deleteCliente(cliente: any) {
    this.confirmationService.confirm({
      message: `¿Está seguro de eliminar al cliente "${cliente.nombre} ${cliente.apellido}"?`,
      header: 'Confirmar eliminación',
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, eliminar',
      rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.clienteService.funEliminar(cliente.id_usuario).subscribe({
          next: () => {
            this.messageService.add({
              severity: 'success',
              summary: 'Eliminado',
              detail: 'Cliente eliminado correctamente.'
            });
            this.listarClientes();
          },
          error: (err) => {
            const msg = err?.error?.message;
            this.messageService.add({
              severity: 'error',
              summary: 'Error',
              detail: Array.isArray(msg) ? msg.join(', ') : (msg || 'No se pudo eliminar el cliente.')
            });
          }
        });
      }
    });
  }
}
