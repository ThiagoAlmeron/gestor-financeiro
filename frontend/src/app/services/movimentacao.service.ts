import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

import { environment } from '../../environments/environment';
import { Filtros, Movimentacao, NovaMovimentacao, Resumo } from '../models/movimentacao.model';

/** Único ponto do frontend que conversa com a API REST de movimentações. */
@Injectable({ providedIn: 'root' })
export class MovimentacaoService {
  private readonly http = inject(HttpClient);
  private readonly url = `${environment.apiUrl}/movimentacoes`;

  /** GET /movimentacoes?tipo=&categoria= */
  listar(filtros?: Partial<Filtros>): Observable<Movimentacao[]> {
    let params = new HttpParams();
    if (filtros?.tipo) {
      params = params.set('tipo', filtros.tipo);
    }
    if (filtros?.categoria) {
      params = params.set('categoria', filtros.categoria);
    }
    return this.http.get<Movimentacao[]>(this.url, { params });
  }

  /** GET /movimentacoes/:id */
  buscarPorId(id: string): Observable<Movimentacao> {
    return this.http.get<Movimentacao>(`${this.url}/${id}`);
  }

  /** POST /movimentacoes */
  criar(dados: NovaMovimentacao): Observable<Movimentacao> {
    return this.http.post<Movimentacao>(this.url, dados);
  }

  /** PUT /movimentacoes/:id */
  atualizar(id: string, dados: NovaMovimentacao): Observable<Movimentacao> {
    return this.http.put<Movimentacao>(`${this.url}/${id}`, dados);
  }

  /** DELETE /movimentacoes/:id */
  remover(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  /** GET /movimentacoes/resumo: saldo, totais e totais por categoria */
  resumo(): Observable<Resumo> {
    return this.http.get<Resumo>(`${this.url}/resumo`);
  }
}
