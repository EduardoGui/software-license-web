import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { switchMap } from 'rxjs';

import { Icon } from '../../shared/icons/icon';
import { EquipamentoAlocacao } from '../equipamento-alocacoes/equipamento-alocacao';
import { EquipamentoAlocacaoService } from '../equipamento-alocacoes/equipamento-alocacao.service';
import { Usuario } from '../usuarios/usuario';
import { UsuarioService } from '../usuarios/usuario.service';
import { Equipamento } from './equipamento';

export type ModoEquipamentoModal = 'historico' | 'encerrar' | 'alocar';

const MS_POR_DIA = 86_400_000;

@Component({
  selector: 'app-equipamento-modal',
  imports: [FormsModule, DatePipe, Icon],
  templateUrl: './equipamento-modal.html',
  styleUrl: './equipamento-modal.scss',
})
export class EquipamentoModal implements OnInit {
  private readonly alocacaoService = inject(EquipamentoAlocacaoService);
  private readonly usuarioService = inject(UsuarioService);

  readonly equipamento = input.required<Equipamento>();
  readonly modoInicial = input<ModoEquipamentoModal>('historico');
  readonly fechar = output<void>();
  readonly alterado = output<void>();

  protected readonly modo = signal<ModoEquipamentoModal>('historico');
  protected readonly alocacoes = signal<EquipamentoAlocacao[]>([]);
  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erroCarga = signal(false);
  protected readonly salvando = signal(false);
  protected readonly erro = signal<string | null>(null);

  protected data = this.hoje();
  protected observacao = '';
  // 0 = "Backup (reserva)": o equipamento fica guardado e deixa de ser cobrado na locação.
  protected usuarioId: number | null = null;
  protected colocarEmBackup = false;

  protected readonly alocacaoAtual = computed(() => this.alocacoes().find((a) => a.dataFim === null) ?? null);
  protected readonly totalDias = computed(() => this.alocacoes().reduce((soma, a) => soma + this.dias(a), 0));

  ngOnInit(): void {
    this.modo.set(this.modoInicial());
    this.carregarHistorico();
    if (this.modoInicial() === 'alocar') {
      this.carregarUsuarios();
    }
  }

  @HostListener('document:keydown.escape')
  protected aoApertarEsc(): void {
    this.fechar.emit();
  }

  protected descricao(): string {
    const e = this.equipamento();
    return [e.marca, e.modelo].filter(Boolean).join(' ') || e.tipoEquipamentoNome;
  }

  protected iniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    return ((partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  }

  protected duracao(alocacao: EquipamentoAlocacao): string {
    return this.formatarDias(this.dias(alocacao));
  }

  protected formatarDias(dias: number): string {
    if (dias < 31) {
      return dias === 1 ? '1 dia' : `${dias} dias`;
    }
    const meses = Math.round(dias / 30.4);
    return meses === 1 ? '1 mês' : `${meses} meses`;
  }

  protected irPara(modo: ModoEquipamentoModal): void {
    this.erro.set(null);
    this.modo.set(modo);
    if (modo === 'alocar' && this.usuarios().length === 0) {
      this.carregarUsuarios();
    }
  }

  protected voltar(): void {
    if (this.modoInicial() === 'historico') {
      this.irPara('historico');
    } else {
      this.fechar.emit();
    }
  }

  protected confirmarEncerramento(): void {
    const atual = this.alocacaoAtual();
    if (!atual || !this.data) {
      return;
    }
    const encerrar$ = this.alocacaoService.encerrar(atual.id, { dataFim: this.data, observacao: this.observacao.trim() || null });
    const chamada$ = this.colocarEmBackup
      ? encerrar$.pipe(
          // O Backup começa no dia seguinte à devolução: o último dia com o usuário ainda é cobrado.
          switchMap(() => this.alocacaoService.alocar({ equipamentoId: this.equipamento().id, usuarioId: null, reserva: true, dataInicio: this.diaSeguinte(this.data), observacao: null })),
        )
      : encerrar$;
    this.executar(chamada$, 'Não foi possível encerrar a alocação.');
  }

  protected confirmarAlocacao(): void {
    if (this.usuarioId === null || !this.data) {
      this.erro.set('Escolha o usuário e a data de início.');
      return;
    }
    const reserva = this.usuarioId === 0;
    this.executar(
      this.alocacaoService.alocar({ equipamentoId: this.equipamento().id, usuarioId: reserva ? null : this.usuarioId, reserva, dataInicio: this.data, observacao: this.observacao.trim() || null }),
      'Não foi possível registrar a alocação.',
    );
  }

  private executar(chamada: import('rxjs').Observable<unknown>, mensagemPadrao: string): void {
    this.salvando.set(true);
    this.erro.set(null);
    chamada.subscribe({
      next: () => {
        this.salvando.set(false);
        this.alterado.emit();
        this.fechar.emit();
      },
      error: (err) => {
        this.salvando.set(false);
        this.erro.set(err?.error?.message ?? mensagemPadrao);
      },
    });
  }

  private carregarHistorico(): void {
    this.carregando.set(true);
    this.alocacaoService.listar({ equipamentoId: this.equipamento().id, tamanhoPagina: 50 }).subscribe({
      next: (pagina) => {
        this.alocacoes.set(pagina.itens);
        this.carregando.set(false);
      },
      error: () => {
        this.erroCarga.set(true);
        this.carregando.set(false);
      },
    });
  }

  private carregarUsuarios(): void {
    this.usuarioService.listar({ status: 'Ativo' }).subscribe((usuarios) => this.usuarios.set(usuarios));
  }

  private dias(alocacao: EquipamentoAlocacao): number {
    const inicio = new Date(alocacao.dataInicio + 'T00:00:00').getTime();
    const fim = alocacao.dataFim ? new Date(alocacao.dataFim + 'T00:00:00').getTime() : Date.now();
    return Math.max(0, Math.round((fim - inicio) / MS_POR_DIA));
  }

  private diaSeguinte(data: string): string {
    const d = new Date(data + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private hoje(): string {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
}
