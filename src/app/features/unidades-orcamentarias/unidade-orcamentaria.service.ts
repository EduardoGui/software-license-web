import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  UnidadeOrcamentaria,
  UnidadeOrcamentariaFiltro,
  UnidadeOrcamentariaHistorico,
  UnidadeOrcamentariaPayload,
  UnidadeOrcamentariaUsada,
} from './unidade-orcamentaria';

@Injectable({ providedIn: 'root' })
export class UnidadeOrcamentariaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/unidades-orcamentarias`;

  listar(filtro: UnidadeOrcamentariaFiltro = {}): Observable<UnidadeOrcamentaria[]> {
    let params = new HttpParams();
    if (filtro.setorId) params = params.set('setorId', filtro.setorId);
    if (filtro.codigo) params = params.set('codigo', filtro.codigo);
    if (filtro.descricao) params = params.set('descricao', filtro.descricao);
    if (filtro.apropriacao) params = params.set('apropriacao', filtro.apropriacao);
    if (filtro.tipo) params = params.set('tipo', filtro.tipo);
    if (filtro.uau) params = params.set('uau', filtro.uau);
    if (filtro.ativa !== undefined) params = params.set('ativa', filtro.ativa);

    return this.http.get<UnidadeOrcamentaria[]>(this.baseUrl, { params });
  }

  usadasPorFornecedor(fornecedorId: number): Observable<UnidadeOrcamentariaUsada[]> {
    return this.http.get<UnidadeOrcamentariaUsada[]>(`${this.baseUrl}/usadas-por-fornecedor/${fornecedorId}`);
  }

  // Descrições já lançadas e a UA escolhida para cada uma (base da busca inteligente de UA).
  historicoDescricoes(): Observable<UnidadeOrcamentariaHistorico[]> {
    return this.http.get<UnidadeOrcamentariaHistorico[]>(`${this.baseUrl}/historico-descricoes`);
  }

  obter(id: number): Observable<UnidadeOrcamentaria> {
    return this.http.get<UnidadeOrcamentaria>(`${this.baseUrl}/${id}`);
  }

  criar(payload: UnidadeOrcamentariaPayload): Observable<UnidadeOrcamentaria> {
    return this.http.post<UnidadeOrcamentaria>(this.baseUrl, payload);
  }

  atualizar(id: number, payload: UnidadeOrcamentariaPayload): Observable<UnidadeOrcamentaria> {
    return this.http.put<UnidadeOrcamentaria>(`${this.baseUrl}/${id}`, payload);
  }
}
