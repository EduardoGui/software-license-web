import { DecimalPipe } from '@angular/common';
import { Component, ElementRef, HostListener, effect, inject, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { Icon } from '../../shared/icons/icon';
import { DataBrPipe } from '../../shared/pipes/data-br.pipe';
import { EspelhoLocacao, EspelhoLocacaoFiltro, GrupoLocacao, LocacaoLancamentoAvulso } from './locacao-espelho';
import { LocacaoEspelhoService } from './locacao-espelho.service';

const NOMES_MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const CHAVE_FORNECEDOR = 'espelho-locacao.fornecedor';

@Component({
  selector: 'app-locacao-espelho-page',
  imports: [FormsModule, Icon, DecimalPipe, DataBrPipe],
  templateUrl: './locacao-espelho-page.html',
  styleUrl: './locacao-espelho-page.scss',
})
export class LocacaoEspelhoPage {
  private readonly service = inject(LocacaoEspelhoService);
  private readonly tabelaPrincipal = viewChild<ElementRef<HTMLElement>>('tabelaPrincipal');

  protected readonly nomesMeses = NOMES_MESES;
  protected readonly anos = [new Date().getFullYear() - 1, new Date().getFullYear(), new Date().getFullYear() + 1];

  protected readonly espelho = signal<EspelhoLocacao | null>(null);
  protected readonly carregando = signal(false);
  protected readonly erro = signal<string | null>(null);
  protected readonly baixando = signal<'xlsx' | 'pdf' | null>(null);

  protected readonly grupos = signal<GrupoLocacao[]>([]);
  protected readonly lancamentos = signal<LocacaoLancamentoAvulso[]>([]);
  protected readonly erroCadastro = signal<string | null>(null);

  protected filtro: EspelhoLocacaoFiltro = this.filtroPadrao();
  protected novoLancamento = { data: '', descricao: 'Frete', valor: null as number | null };
  protected novoGrupo = { titulo: '', descricaoLinha: '', ordem: 1 };

  constructor() {
    // Dá à tabela a altura que sobra na tela: as barras de rolagem ficam sempre à vista.
    effect(() => {
      this.espelho();
      setTimeout(() => this.ajustarAlturaTabela());
    });

    this.carregarGrupos();
    if (this.filtro.fornecedorNome) {
      this.gerar();
    }
  }

  @HostListener('window:resize')
  protected ajustarAlturaTabela(): void {
    const el = this.tabelaPrincipal()?.nativeElement;
    if (!el) {
      return;
    }

    const rolagem = el.closest('.conteudo');
    const topo = el.getBoundingClientRect().top + (rolagem?.scrollTop ?? 0);
    el.style.maxHeight = `${Math.max(240, window.innerHeight - topo - 24)}px`;
  }

  private filtroPadrao(): EspelhoLocacaoFiltro {
    const hoje = new Date();
    // O espelho costuma ser emitido no começo do mês seguinte: sugere o mês anterior.
    const anterior = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
    return {
      ano: anterior.getFullYear(),
      mes: anterior.getMonth() + 1,
      fornecedorNome: localStorage.getItem(CHAVE_FORNECEDOR) ?? '',
      metodo: 'MesComercial30',
    };
  }

  protected gerar(): void {
    if (!this.filtro.fornecedorNome?.trim()) {
      this.erro.set('Informe o fornecedor (ex.: parte do nome).');
      return;
    }
    localStorage.setItem(CHAVE_FORNECEDOR, this.filtro.fornecedorNome.trim());
    this.carregando.set(true);
    this.erro.set(null);
    this.service.gerar(this.filtro).subscribe({
      next: (espelho) => {
        this.espelho.set(espelho);
        this.carregando.set(false);
      },
      error: (err) => {
        this.espelho.set(null);
        this.erro.set(err?.error?.message ?? 'Não foi possível gerar o espelho.');
        this.carregando.set(false);
      },
    });
    this.carregarLancamentos();
  }

  protected baixar(formato: 'xlsx' | 'pdf'): void {
    this.baixando.set(formato);
    this.service.baixar(this.filtro, formato).subscribe({
      next: (blob) => {
        this.baixando.set(null);
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `Espelho de Medição ${this.filtro.fornecedorNome} ${String(this.filtro.mes).padStart(2, '0')}-${this.filtro.ano}.${formato}`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: () => {
        this.baixando.set(null);
        this.erro.set('Não foi possível baixar o arquivo.');
      },
    });
  }

  protected mobilizacao(data: string | null): string {
    if (!data) return 'N/A';
    const [ano, mes, dia] = data.split('-').map(Number);
    const abrev = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'][mes - 1];
    return `${String(dia).padStart(2, '0')}/${abrev}${ano === this.filtro.ano ? '' : '/' + String(ano).slice(2)}`;
  }

  // ---- Lançamentos avulsos (frete etc.)

  private carregarLancamentos(): void {
    this.service.listarLancamentos(this.filtro.ano, this.filtro.mes, this.filtro.fornecedorNome).subscribe({
      next: (l) => this.lancamentos.set(l),
      error: () => this.lancamentos.set([]),
    });
  }

  protected adicionarLancamento(): void {
    const { data, descricao, valor } = this.novoLancamento;
    const fornecedor = this.espelho()?.subcontratado ?? this.filtro.fornecedorNome ?? '';
    if (!data || !descricao.trim() || !valor || valor <= 0 || !fornecedor) {
      this.erroCadastro.set('Informe data, descrição e valor do lançamento.');
      return;
    }
    this.erroCadastro.set(null);
    this.service.criarLancamento({ fornecedorNome: fornecedor, data, descricao: descricao.trim(), valor }).subscribe({
      next: () => {
        this.novoLancamento = { data: '', descricao: 'Frete', valor: null };
        this.gerar();
      },
      error: (err) => this.erroCadastro.set(err?.error?.message ?? 'Não foi possível salvar o lançamento.'),
    });
  }

  protected excluirLancamento(lancamento: LocacaoLancamentoAvulso): void {
    if (!confirm(`Excluir o lançamento "${lancamento.descricao}"?`)) return;
    this.service.excluirLancamento(lancamento.id).subscribe({ next: () => this.gerar() });
  }

  // ---- Grupos do espelho

  private carregarGrupos(): void {
    this.service.listarGrupos().subscribe({ next: (g) => this.grupos.set(g), error: () => this.grupos.set([]) });
  }

  protected adicionarGrupo(): void {
    const { titulo, descricaoLinha, ordem } = this.novoGrupo;
    if (!titulo.trim() || !descricaoLinha.trim()) {
      this.erroCadastro.set('Informe o título da seção e a descrição da linha.');
      return;
    }
    this.erroCadastro.set(null);
    this.service.criarGrupo({ titulo: titulo.trim().toUpperCase(), descricaoLinha: descricaoLinha.trim(), ordem }).subscribe({
      next: () => {
        this.novoGrupo = { titulo: '', descricaoLinha: '', ordem: this.grupos().length + 2 };
        this.carregarGrupos();
      },
      error: (err) => this.erroCadastro.set(err?.error?.message ?? 'Não foi possível criar o grupo.'),
    });
  }

  protected excluirGrupo(grupo: GrupoLocacao): void {
    if (!confirm(`Excluir o grupo "${grupo.titulo}"?`)) return;
    this.service.excluirGrupo(grupo.id).subscribe({
      next: () => this.carregarGrupos(),
      error: (err) => this.erroCadastro.set(err?.error?.message ?? 'Não foi possível excluir o grupo.'),
    });
  }
}
