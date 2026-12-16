import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  EspelhoLocacao,
  EspelhoLocacaoFiltro,
  GrupoLocacao,
  GrupoLocacaoPayload,
  LocacaoLancamentoAvulso,
  LocacaoLancamentoAvulsoPayload,
} from './locacao-espelho';

@Injectable({ providedIn: 'root' })
export class LocacaoEspelhoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/locacao`;

  gerar(filtro: EspelhoLocacaoFiltro): Observable<EspelhoLocacao> {
    return this.http.get<EspelhoLocacao>(`${this.baseUrl}/espelho`, { params: this.params(filtro) });
  }

  baixar(filtro: EspelhoLocacaoFiltro, formato: 'xlsx' | 'pdf'): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/espelho`, { params: this.params(filtro).set('formato', formato), responseType: 'blob' });
  }

  listarGrupos(): Observable<GrupoLocacao[]> {
    return this.http.get<GrupoLocacao[]>(`${this.baseUrl}/grupos`);
  }

  criarGrupo(payload: GrupoLocacaoPayload): Observable<GrupoLocacao> {
    return this.http.post<GrupoLocacao>(`${this.baseUrl}/grupos`, payload);
  }

  atualizarGrupo(id: number, payload: GrupoLocacaoPayload): Observable<GrupoLocacao> {
    return this.http.put<GrupoLocacao>(`${this.baseUrl}/grupos/${id}`, payload);
  }

  excluirGrupo(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/grupos/${id}`);
  }

  listarLancamentos(ano: number, mes: number, fornecedorNome?: string): Observable<LocacaoLancamentoAvulso[]> {
    let params = new HttpParams().set('ano', ano).set('mes', mes);
    if (fornecedorNome) params = params.set('fornecedorNome', fornecedorNome);
    return this.http.get<LocacaoLancamentoAvulso[]>(`${this.baseUrl}/lancamentos`, { params });
  }

  criarLancamento(payload: LocacaoLancamentoAvulsoPayload): Observable<LocacaoLancamentoAvulso> {
    return this.http.post<LocacaoLancamentoAvulso>(`${this.baseUrl}/lancamentos`, payload);
  }

  excluirLancamento(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/lancamentos/${id}`);
  }

  private params(filtro: EspelhoLocacaoFiltro): HttpParams {
    let params = new HttpParams().set('ano', filtro.ano).set('mes', filtro.mes);
    if (filtro.fornecedorNome) params = params.set('fornecedorNome', filtro.fornecedorNome);
    if (filtro.numeroBm) params = params.set('numeroBm', filtro.numeroBm);
    if (filtro.dataEmissao) params = params.set('dataEmissao', filtro.dataEmissao);
    if (filtro.metodo) params = params.set('metodo', filtro.metodo);
    return params;
  }
}
