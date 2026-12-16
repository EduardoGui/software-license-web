import { Routes } from '@angular/router';

import { authGuard } from './core/auth-guard';
import { adminGuard } from './core/admin-guard';
import { administrativoGuard } from './core/administrativo-guard';
import { usuarioViewGuard } from './core/usuario-view-guard';
import { Login } from './features/auth/login';
import { DefinirSenha } from './features/auth/definir-senha';
import { EsqueciSenha } from './features/auth/esqueci-senha';
import { AlterarSenha } from './features/auth/alterar-senha';
import { RecebimentoPage } from './features/recebimento/recebimento-page';
import { DashboardPage } from './features/dashboard/dashboard-page';
import { AgendaPage } from './features/agenda/agenda-page';
import { TarefasRecorrentesList } from './features/tarefas-recorrentes/tarefas-recorrentes-list';
import { TarefaRecorrenteForm } from './features/tarefas-recorrentes/tarefa-recorrente-form';
import { UsuariosList } from './features/usuarios/usuarios-list';
import { UsuarioForm } from './features/usuarios/usuario-form';
import { UsuarioView } from './features/usuarios/usuario-view';
import { AcessoPage } from './features/acesso/acesso-page';
import { OrganogramaPage } from './features/organograma/organograma-page';
import { UsuarioPerfilForm } from './features/usuarios/usuario-perfil-form';
import { LicencasList } from './features/licencas/licencas-list';
import { LicencaForm } from './features/licencas/licenca-form';
import { LicencaView } from './features/licencas/licenca-view';
import { LicencaAlterarValor } from './features/licencas/licenca-alterar-valor';
import { LicencaCustoMensalPage } from './features/licenca-custo-mensal/licenca-custo-mensal-page';
import { MovimentacoesList } from './features/movimentacoes/movimentacoes-list';
import { MovimentacaoForm } from './features/movimentacoes/movimentacao-form';
import { MovimentacaoEncerrar } from './features/movimentacoes/movimentacao-encerrar';
import { MovimentacaoEditarEncerramento } from './features/movimentacoes/movimentacao-editar-encerramento';
import { TimelinePage } from './features/timeline/timeline-page';
import { TiposEquipamentoList } from './features/tipos-equipamento/tipos-equipamento-list';
import { TipoEquipamentoForm } from './features/tipos-equipamento/tipo-equipamento-form';
import { NotasFiscaisEntradaList } from './features/notas-fiscais-entrada/notas-fiscais-entrada-list';
import { NotaFiscalEntradaForm } from './features/notas-fiscais-entrada/nota-fiscal-entrada-form';
import { NotaFiscalEntradaView } from './features/notas-fiscais-entrada/nota-fiscal-entrada-view';
import { EquipamentosList } from './features/equipamentos/equipamentos-list';
import { EquipamentoBaixar } from './features/equipamentos/equipamento-baixar';
import { EquipamentoForm } from './features/equipamentos/equipamento-form';
import { EquipamentoAlocacoesList } from './features/equipamento-alocacoes/equipamento-alocacoes-list';
import { EquipamentoAlocacaoForm } from './features/equipamento-alocacoes/equipamento-alocacao-form';
import { EquipamentoAlocacaoEncerrar } from './features/equipamento-alocacoes/equipamento-alocacao-encerrar';
import { EquipamentoAlocacaoEditarEncerramento } from './features/equipamento-alocacoes/equipamento-alocacao-editar-encerramento';
import { LocacaoEspelhoPage } from './features/locacao-espelho/locacao-espelho-page';
import { RelatorioMensalLocacaoPage } from './features/relatorio-mensal-locacao/relatorio-mensal-locacao-page';
import { InventarioPage } from './features/inventario/inventario-page';
import { SetoresList } from './features/setores/setores-list';
import { SetorForm } from './features/setores/setor-form';
import { FeriadoForm } from './features/feriados/feriado-form';
import { SaldoFeriasList } from './features/ferias/saldo-ferias-list';
import { PeriodoFeriasDetalhe } from './features/ferias/periodo-ferias-detalhe';
import { RecessosList } from './features/ferias/recessos-list';
import { RecessoDetalhe } from './features/ferias/recesso-detalhe';
import { FeriasAcompanhamentoPage } from './features/ferias/ferias-acompanhamento-page';
import { FeriasDashboardPage } from './features/ferias/ferias-dashboard-page';
import { FeriasCalendarioPage } from './features/ferias/ferias-calendario-page';
import { FeriasPainel } from './features/ferias/ferias-painel';
import { FeriasConfiguracoes } from './features/ferias/ferias-configuracoes';
import { UnidadesOrcamentariasList } from './features/unidades-orcamentarias/unidades-orcamentarias-list';
import { UnidadeOrcamentariaForm } from './features/unidades-orcamentarias/unidade-orcamentaria-form';
import { TipoDespesaForm } from './features/tipos-despesa/tipo-despesa-form';
import { ReembolsosPainel } from './features/reembolsos-despesa/reembolsos-painel';
import { ReembolsosConfiguracoes } from './features/reembolsos-despesa/reembolsos-configuracoes';
import { ReembolsosDespesaList } from './features/reembolsos-despesa/reembolsos-despesa-list';
import { ReembolsoDespesaForm } from './features/reembolsos-despesa/reembolso-despesa-form';
import { ReembolsosDespesaPendentesList } from './features/reembolsos-despesa/reembolsos-despesa-pendentes-list';
import { ReembolsosDespesaAprovadosList } from './features/reembolsos-despesa/reembolsos-despesa-aprovados-list';
import { ReembolsoDespesaDecidir } from './features/reembolsos-despesa/reembolso-despesa-decidir';
import { ReembolsoDespesaAprovacaoDetalhe } from './features/reembolsos-despesa/reembolso-despesa-aprovacao-detalhe';
import { EmailNotificacaoReembolsoForm } from './features/emails-notificacao-reembolso/email-notificacao-reembolso-form';
import { LocaisList } from './features/locais/locais-list';
import { LocalForm } from './features/locais/local-form';
import { LogsAuditoriaList } from './features/logs-auditoria/logs-auditoria-list';
import { TiposPatrimonioList } from './features/tipos-patrimonio/tipos-patrimonio-list';
import { TipoPatrimonioForm } from './features/tipos-patrimonio/tipo-patrimonio-form';
import { PatrimonioItensList } from './features/patrimonio/patrimonio-itens-list';
import { PatrimonioItemForm } from './features/patrimonio/patrimonio-item-form';
import { EmpresasPjList } from './features/empresas-pj/empresas-pj-list';
import { EmpresaPjForm } from './features/empresas-pj/empresa-pj-form';
import { FornecedoresList } from './features/fornecedores/fornecedores-list';
import { FornecedorForm } from './features/fornecedores/fornecedor-form';
import { ContratosPainel } from './features/contratos/contratos-painel';
import { ContratosList } from './features/contratos/contratos-list';
import { ContratoForm } from './features/contratos/contrato-form';
import { ContratoView } from './features/contratos/contrato-view';
import { ContratosTimeline } from './features/contratos/contratos-timeline';
import { BaseDadosEngenhariaPage } from './features/contratos/base-dados-engenharia-page';
import { MedicaoBmImprimir } from './features/contratos/medicao-bm-imprimir';
import { PlanoSaudePainel } from './features/plano-saude/plano-saude-painel';
import { OrdensCompraList } from './features/ordens-compra/ordens-compra-list';
import { OrdemCompraForm } from './features/ordens-compra/ordem-compra-form';
import { OrdemCompraView } from './features/ordens-compra/ordem-compra-view';
import { CampanhasEntregaList } from './features/campanhas-entrega/campanhas-entrega-list';
import { CampanhaEntregaDetail } from './features/campanhas-entrega/campanha-entrega-detail';
import { DespesasAvulsasList } from './features/despesas-avulsas/despesas-avulsas-list';
import { DespesaAvulsaForm } from './features/despesas-avulsas/despesa-avulsa-form';
import { DespesaAvulsaView } from './features/despesas-avulsas/despesa-avulsa-view';
import { ObrigacoesList } from './features/obrigacoes/obrigacoes-list';
import { ObrigacaoView } from './features/obrigacoes/obrigacao-view';

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'definir-senha', component: DefinirSenha },
  { path: 'esqueci-senha', component: EsqueciSenha },
  { path: 'recebimento/:token', component: RecebimentoPage },
  {
    path: 'contratos/:id/medicoes/:medicaoId/imprimir',
    component: MedicaoBmImprimir,
    canActivate: [authGuard, adminGuard],
  },
  {
    path: '',
    canActivateChild: [authGuard],
    children: [
      { path: '', component: DashboardPage, canActivate: [adminGuard] },
      { path: 'agenda', component: AgendaPage, canActivate: [adminGuard] },
      { path: 'agenda/tarefas', component: TarefasRecorrentesList, canActivate: [adminGuard] },
      { path: 'agenda/tarefas/novo', component: TarefaRecorrenteForm, canActivate: [adminGuard] },
      { path: 'agenda/tarefas/:id/editar', component: TarefaRecorrenteForm, canActivate: [adminGuard] },
      { path: 'usuarios', component: UsuariosList, canActivate: [adminGuard] },
      { path: 'minha-conta/senha', component: AlterarSenha },
      { path: 'usuarios/acesso', component: AcessoPage, canActivate: [adminGuard] },
      { path: 'usuarios/hierarquia', component: OrganogramaPage, canActivate: [adminGuard] },
      { path: 'usuarios/novo', component: UsuarioForm, canActivate: [adminGuard] },
      { path: 'usuarios/:id/editar', component: UsuarioForm, canActivate: [adminGuard] },
      { path: 'usuarios/:id/perfil', component: UsuarioPerfilForm, canActivate: [usuarioViewGuard] },
      { path: 'usuarios/:id', component: UsuarioView, canActivate: [usuarioViewGuard] },
      { path: 'licencas', component: LicencasList, canActivate: [adminGuard] },
      { path: 'licencas/novo', component: LicencaForm, canActivate: [adminGuard] },
      { path: 'licencas/custo-mensal', component: LicencaCustoMensalPage, canActivate: [adminGuard] },
      { path: 'licencas/:id/editar', component: LicencaForm, canActivate: [adminGuard] },
      { path: 'licencas/:id/alterar-valor', component: LicencaAlterarValor, canActivate: [adminGuard] },
      { path: 'licencas/:id', component: LicencaView, canActivate: [adminGuard] },
      { path: 'movimentacoes', component: MovimentacoesList, canActivate: [adminGuard] },
      { path: 'movimentacoes/nova', component: MovimentacaoForm, canActivate: [adminGuard] },
      { path: 'movimentacoes/:id/encerrar', component: MovimentacaoEncerrar, canActivate: [adminGuard] },
      { path: 'movimentacoes/:id/editar', component: MovimentacaoEditarEncerramento, canActivate: [adminGuard] },
      { path: 'timeline', component: TimelinePage, canActivate: [adminGuard] },
      { path: 'equipamentos/tipos', component: TiposEquipamentoList, canActivate: [adminGuard] },
      { path: 'equipamentos/tipos/novo', component: TipoEquipamentoForm, canActivate: [adminGuard] },
      { path: 'equipamentos/tipos/:id/editar', component: TipoEquipamentoForm, canActivate: [adminGuard] },
      {
        path: 'equipamentos/notas-fiscais',
        component: NotasFiscaisEntradaList,
        canActivate: [administrativoGuard],
      },
      {
        path: 'equipamentos/notas-fiscais/novo',
        component: NotaFiscalEntradaForm,
        canActivate: [administrativoGuard],
      },
      {
        path: 'equipamentos/notas-fiscais/:id',
        component: NotaFiscalEntradaView,
        canActivate: [administrativoGuard],
      },
      { path: 'equipamentos/lista', component: EquipamentosList, canActivate: [adminGuard] },
      { path: 'equipamentos/lista/:id/editar', component: EquipamentoForm, canActivate: [adminGuard] },
      { path: 'equipamentos/lista/:id/baixar', component: EquipamentoBaixar, canActivate: [adminGuard] },
      { path: 'equipamentos/alocacoes', component: EquipamentoAlocacoesList, canActivate: [adminGuard] },
      { path: 'equipamentos/alocacoes/nova', component: EquipamentoAlocacaoForm, canActivate: [adminGuard] },
      { path: 'equipamentos/alocacoes/:id/encerrar', component: EquipamentoAlocacaoEncerrar, canActivate: [adminGuard] },
      {
        path: 'equipamentos/alocacoes/:id/editar',
        component: EquipamentoAlocacaoEditarEncerramento,
        canActivate: [adminGuard],
      },
      { path: 'equipamentos/relatorio-mensal', component: RelatorioMensalLocacaoPage, canActivate: [adminGuard] },
      { path: 'equipamentos/espelho-locacao', component: LocacaoEspelhoPage, canActivate: [adminGuard] },
      { path: 'equipamentos/inventario', component: InventarioPage, canActivate: [adminGuard] },
      { path: 'patrimonio/tipos', component: TiposPatrimonioList, canActivate: [administrativoGuard] },
      { path: 'patrimonio/tipos/novo', component: TipoPatrimonioForm, canActivate: [administrativoGuard] },
      { path: 'patrimonio/tipos/:id/editar', component: TipoPatrimonioForm, canActivate: [administrativoGuard] },
      { path: 'patrimonio', component: PatrimonioItensList, canActivate: [administrativoGuard] },
      { path: 'patrimonio/:id/editar', component: PatrimonioItemForm, canActivate: [administrativoGuard] },
      { path: 'dp/setores', component: SetoresList, canActivate: [adminGuard] },
      { path: 'dp/setores/novo', component: SetorForm, canActivate: [adminGuard] },
      { path: 'dp/setores/:id/editar', component: SetorForm, canActivate: [adminGuard] },
      {
        path: 'ferias',
        component: FeriasPainel,
        canActivate: [administrativoGuard],
        children: [
          { path: '', redirectTo: 'acompanhamento', pathMatch: 'full' },
          { path: 'acompanhamento', component: FeriasAcompanhamentoPage },
          { path: 'visao-geral', component: FeriasDashboardPage },
          { path: 'colaboradores', component: SaldoFeriasList },
          { path: 'colaboradores/:id', component: PeriodoFeriasDetalhe },
          { path: 'calendario', component: FeriasCalendarioPage },
          { path: 'recessos', component: RecessosList },
          { path: 'recessos/:id', component: RecessoDetalhe },
          { path: 'configuracoes', component: FeriasConfiguracoes },
          { path: 'configuracoes/feriados/novo', component: FeriadoForm },
          { path: 'configuracoes/feriados/:id/editar', component: FeriadoForm },
        ],
      },
      { path: 'dp/unidades-orcamentarias', component: UnidadesOrcamentariasList, canActivate: [adminGuard] },
      { path: 'dp/unidades-orcamentarias/novo', component: UnidadeOrcamentariaForm, canActivate: [adminGuard] },
      { path: 'dp/unidades-orcamentarias/:id/editar', component: UnidadeOrcamentariaForm, canActivate: [adminGuard] },
      { path: 'dp/logs-auditoria', component: LogsAuditoriaList, canActivate: [adminGuard] },
      { path: 'dp/locais', component: LocaisList, canActivate: [administrativoGuard] },
      { path: 'dp/locais/novo', component: LocalForm, canActivate: [administrativoGuard] },
      { path: 'dp/locais/:id/editar', component: LocalForm, canActivate: [administrativoGuard] },
      { path: 'dp/empresas-pj', component: EmpresasPjList, canActivate: [administrativoGuard] },
      { path: 'dp/empresas-pj/novo', component: EmpresaPjForm, canActivate: [administrativoGuard] },
      { path: 'dp/empresas-pj/:id/editar', component: EmpresaPjForm, canActivate: [administrativoGuard] },
      { path: 'dp/fornecedores', component: FornecedoresList, canActivate: [adminGuard] },
      { path: 'dp/fornecedores/novo', component: FornecedorForm, canActivate: [administrativoGuard] },
      { path: 'dp/fornecedores/:id/editar', component: FornecedorForm, canActivate: [adminGuard] },
      {
        path: 'plano-saude',
        component: PlanoSaudePainel,
        canActivate: [administrativoGuard],
        children: [
          { path: '', redirectTo: 'lancamento-mensal', pathMatch: 'full' },
          { path: 'lancamento-mensal', loadComponent: () => import('./features/plano-saude-custos/plano-saude-custos-page').then((m) => m.PlanoSaudeCustosPage) },
          { path: 'relatorio-mensal', loadComponent: () => import('./features/plano-saude-relatorio/plano-saude-relatorio-page').then((m) => m.PlanoSaudeRelatorioPage) },
          { path: 'faturas', loadComponent: () => import('./features/faturas-plano-saude/faturas-plano-saude-list').then((m) => m.FaturasPlanoSaudeList) },
          { path: 'faturas/nova', loadComponent: () => import('./features/faturas-plano-saude/fatura-plano-saude-form').then((m) => m.FaturaPlanoSaudeForm) },
          { path: 'faturas/:id/editar', loadComponent: () => import('./features/faturas-plano-saude/fatura-plano-saude-form').then((m) => m.FaturaPlanoSaudeForm) },
          { path: 'faturas/:id', loadComponent: () => import('./features/faturas-plano-saude/fatura-plano-saude-view').then((m) => m.FaturaPlanoSaudeView) },
          { path: 'notas-debito', loadComponent: () => import('./features/notas-debito-pj/notas-debito-pj-list').then((m) => m.NotasDebitoPjList) },
          { path: 'notas-debito/nova', loadComponent: () => import('./features/notas-debito-pj/nota-debito-pj-form').then((m) => m.NotaDebitoPjForm) },
          { path: 'notas-debito/:id/editar', loadComponent: () => import('./features/notas-debito-pj/nota-debito-pj-form').then((m) => m.NotaDebitoPjForm) },
          { path: 'notas-debito/:id', loadComponent: () => import('./features/notas-debito-pj/nota-debito-pj-view').then((m) => m.NotaDebitoPjView) },
        ],
      },
      // Endereços antigos (favoritos) continuam funcionando.
      { path: 'dp/plano-saude/custos', redirectTo: 'plano-saude/lancamento-mensal', pathMatch: 'full' },
      { path: 'dp/plano-saude/relatorio-mensal', redirectTo: 'plano-saude/relatorio-mensal', pathMatch: 'full' },
      { path: 'dp/plano-saude/faturas', redirectTo: 'plano-saude/faturas', pathMatch: 'full' },
      { path: 'dp/plano-saude/notas-debito', redirectTo: 'plano-saude/notas-debito', pathMatch: 'full' },
      {
        path: 'reembolsos',
        component: ReembolsosPainel,
        children: [
          { path: '', redirectTo: 'meus', pathMatch: 'full' },
          { path: 'meus', component: ReembolsosDespesaList },
          { path: 'novo', component: ReembolsoDespesaForm },
          { path: 'pendentes', component: ReembolsosDespesaPendentesList },
          { path: 'aprovados', component: ReembolsosDespesaAprovadosList },
          { path: ':id/detalhe', component: ReembolsoDespesaAprovacaoDetalhe },
          { path: ':id/editar', component: ReembolsoDespesaForm },
          { path: ':id/devolver', component: ReembolsoDespesaDecidir, data: { acao: 'devolver' } },
          { path: ':id/reprovar', component: ReembolsoDespesaDecidir, data: { acao: 'reprovar' } },
          { path: 'configuracoes', component: ReembolsosConfiguracoes, canActivate: [administrativoGuard] },
          { path: 'configuracoes/tipos-despesa/novo', component: TipoDespesaForm, canActivate: [administrativoGuard] },
          {
            path: 'configuracoes/tipos-despesa/:id/editar',
            component: TipoDespesaForm,
            canActivate: [administrativoGuard],
          },
          {
            path: 'configuracoes/emails-notificacao/novo',
            component: EmailNotificacaoReembolsoForm,
            canActivate: [administrativoGuard],
          },
          {
            path: 'configuracoes/emails-notificacao/:id/editar',
            component: EmailNotificacaoReembolsoForm,
            canActivate: [administrativoGuard],
          },
        ],
      },
      {
        path: 'contratos',
        component: ContratosPainel,
        canActivate: [adminGuard],
        children: [
          { path: '', component: ContratosList },
          { path: 'novo', component: ContratoForm },
          { path: 'timeline', component: ContratosTimeline },
          { path: 'base-dados', component: BaseDadosEngenhariaPage },
          { path: ':id', component: ContratoView },
        ],
      },
      { path: 'ordens-compra', component: OrdensCompraList, canActivate: [administrativoGuard] },
      { path: 'ordens-compra/novo', component: OrdemCompraForm, canActivate: [administrativoGuard] },
      { path: 'ordens-compra/:id/editar', component: OrdemCompraForm, canActivate: [administrativoGuard] },
      { path: 'ordens-compra/:id', component: OrdemCompraView, canActivate: [administrativoGuard] },
      { path: 'campanhas-entrega', component: CampanhasEntregaList, canActivate: [administrativoGuard] },
      { path: 'campanhas-entrega/:id', component: CampanhaEntregaDetail, canActivate: [administrativoGuard] },
      { path: 'despesas-avulsas', component: DespesasAvulsasList, canActivate: [administrativoGuard] },
      { path: 'despesas-avulsas/novo', component: DespesaAvulsaForm, canActivate: [administrativoGuard] },
      { path: 'despesas-avulsas/:id/editar', component: DespesaAvulsaForm, canActivate: [administrativoGuard] },
      { path: 'despesas-avulsas/:id', component: DespesaAvulsaView, canActivate: [administrativoGuard] },
      { path: 'obrigacoes', component: ObrigacoesList, canActivate: [administrativoGuard] },
      { path: 'obrigacoes/:id', component: ObrigacaoView, canActivate: [administrativoGuard] },
    ],
  },
];
