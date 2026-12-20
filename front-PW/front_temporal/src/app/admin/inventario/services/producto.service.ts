import { Injectable, inject } from '@angular/core';
import { environment } from '../../../../environments/environment.development';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ProductoService {

  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  funListar(page = 1, limit = 10, q = '', categoriaId: any = '') {
    let url = `${this.baseUrl}/productos/back?page=${page}&limit=${limit}&q=${encodeURIComponent(q || '')}`;
    if (categoriaId !== null && categoriaId !== undefined && categoriaId !== '') {
      url += `&categoriaId=${categoriaId}`;
    }
    return this.http.get(url);
  }

  funGuardar(registro: any) {
    return this.http.post(`${this.baseUrl}/productos`, registro);
  }

  funModificar(id: number, registro: any) {
    return this.http.patch(`${this.baseUrl}/productos/${id}`, registro);
  }

  funEliminar(id: number) {
    return this.http.delete(`${this.baseUrl}/productos/${id}`);
  }

  actualizarImagen(formdata: FormData, id: number) {
    return this.http.post(`${this.baseUrl}/productos/${id}/actualizar-img`, formdata);
  }
}
