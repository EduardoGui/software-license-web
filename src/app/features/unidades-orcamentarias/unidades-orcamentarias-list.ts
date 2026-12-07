import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Setor } from '../setores/setor';
import { SetorService } from '../setores/setor.service';
import { Icon } from '../../shared/icons/icon';
import { BuscaUaIa } from './busca-ua/busca-ua-ia';
import { TIPOS_UA, UnidadeOrcamentaria, UnidadeOrcamentariaFiltro } from './unidade-orcamentaria';
import { UnidadeOrcamentariaService } from './unidade-orcamentaria.service';

@Component({
  selector: 'app-unidades-orcamentarias-list',
  imports: [FormsModule, RouterLink, Icon, BuscaUaIa],
  templateUrl: './unidades-orcamentarias-list.html',
  styleUrl: './unidades-orcamentarias-list.scss',
})
export class UnidadesOrcamentariasList {
  private readonly unidadeOrcamentariaService = inject(UnidadeOrcamentariaService);
  private readonly setorService = inject(SetorService);

  protected readonly unidades = signal<UnidadeOrcamentaria[]>([]);
  protected readonly setores = signal<Setor[]>([]);
  protected readonly carregando = signal(true);
  protected readonly erro = signal(false);
  // UA escolhida na busca com IA: a linha correspondente da tabela fica destacada.
  protected readonly destaqueId = signal<number | null>(null);

  protected readonly tipos = TIPOS_UA;
  protected filtro: UnidadeOrcamentariaFiltro = { ativa: true };

  constructor() {
    this.setorService.listar().subscribe((setores) => this.setores.set(setores));
    this.buscar();
  }

  protected buscar(): void {
    this.carregando.set(true);
    this.erro.set(false);

    this.unidadeOrcamentariaService.listar(this.filtro).subscribe({
      next: (unidades) => {
        this.unidades.set(unidades);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  // Destaca na tabela a UA escolhida na busca com IA. Se os filtros atuais a escondem, volta ao filtro padrão.
  protected destacar(id: number): void {
    this.destaqueId.set(id);
    if (this.unidades().some((u) => u.id === id)) {
      this.rolarAte(id);
      return;
    }
    this.filtro = { ativa: true };
    this.carregando.set(true);
    this.unidadeOrcamentariaService.listar(this.filtro).subscribe({
      next: (unidades) => {
        this.unidades.set(unidades);
        this.carregando.set(false);
        this.rolarAte(id);
      },
      error: () => {
        this.erro.set(true);
        this.carregando.set(false);
      },
    });
  }

  private rolarAte(id: number): void {
    setTimeout(() => document.getElementById(`ua-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  protected limparFiltro(): void {
    this.filtro = { ativa: true };
    this.buscar();
  }
}
