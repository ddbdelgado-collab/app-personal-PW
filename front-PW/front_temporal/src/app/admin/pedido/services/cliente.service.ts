import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment.development';

@Injectable({
  providedIn: 'root'
})
export class ClienteService {

  private baseUrl = environment.urlServidor;
  private http = inject(HttpClient);

  funListar() {
    return this.http.get(`${this.baseUrl}/cliente`);
  }

  funGuardar(registro: any) {
    return this.http.post(`${this.baseUrl}/cliente`, registro);
  }

  buscarCliente(q: any) {
    return this.http.get(`${this.baseUrl}/cliente/qcliente?q=${q}`);
  }

  constructor() { }
}
