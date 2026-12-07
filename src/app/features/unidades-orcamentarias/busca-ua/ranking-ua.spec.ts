import { describe, expect, it } from 'vitest';

import {
  HistoricoParaBusca,
  UaParaBusca,
  buscarUas,
  criarIndiceBuscaUa,
  descricoesInsumo,
  fragmentosDaUa,
  temResultadoRelevante,
  textoDaUa,
} from './ranking-ua';

const uas: UaParaBusca[] = [
  { id: 1, codigo: 'HP.TI.2003', descricao: 'DESPESAS DE TI', setorNome: 'TECNOLOGIA DA INFORMAÇÃO', apropriacao: 'Locação de Notebooks, Internet, Telefone, DocuSign' },
  { id: 2, codigo: 'HP.DC.2001', descricao: 'DIREÇÃO DO CONTRATO', setorNome: 'DIREÇÃO DO CONTRATO', apropriacao: 'Custo do salário do diretor, despesas com veículos' },
  { id: 3, codigo: 'HP.RH.2004', descricao: 'PLANO DE SAÚDE', setorNome: 'RECURSOS HUMANOS', apropriacao: 'Despesas agregadas das equipes do Indireto' },
  { id: 4, codigo: 'HP.SSM.2005', descricao: 'TREINAMENTOS', setorNome: 'SAÚDE, SEGURANÇA E MEIO AMBIENTE', apropriacao: 'Despesas com treinamento da equipe própria.' },
];

const historico: HistoricoParaBusca[] = [
  { unidadeOrcamentariaId: 2, descricao: 'Locação de veículos', usos: 3 },
  { unidadeOrcamentariaId: 1, descricao: 'Locação de notebook Lenovo', usos: 5 },
];

describe('ranking de UAs (sem vetores de IA)', () => {
  const indice = criarIndiceBuscaUa(uas, historico);

  it('usa o lançamento já feito quando ele é realmente parecido com o que foi digitado', () => {
    const resultados = buscarUas(indice, 'Locação de notebook Lenovo i7', null);
    expect(resultados[0].ua.codigo).toBe('HP.TI.2003');
    expect(resultados[0].motivo.tipo).toBe('historico');
    expect(resultados[0].motivo.descricaoParecida).toBe('Locação de notebook Lenovo');
  });

  it('uma palavra solta em comum com um lançamento antigo não supera o texto da UA que descreve o assunto', () => {
    const resultados = buscarUas(indice, 'locação de internet', null);
    expect(resultados[0].ua.codigo).toBe('HP.TI.2003');
  });

  it('usa o texto da UA quando não há histórico parecido (UA ainda sem lançamentos)', () => {
    const resultados = buscarUas(indice, 'treinamento da equipe', null);
    expect(resultados[0].ua.codigo).toBe('HP.SSM.2005');
    expect(resultados[0].motivo.tipo).toBe('texto-ua');
  });

  it('ignora acentos e maiúsculas', () => {
    const resultados = buscarUas(indice, 'LOCACAO DE NOTEBOOK', null);
    expect(resultados[0].ua.codigo).toBe('HP.TI.2003');
  });

  it('as probabilidades somam 1 e vêm em ordem decrescente', () => {
    const resultados = buscarUas(indice, 'locação de notebook', null);
    const soma = resultados.reduce((s, r) => s + r.probabilidade, 0);
    expect(soma).toBeCloseTo(1, 5);
    for (let i = 1; i < resultados.length; i++) {
      expect(resultados[i - 1].probabilidade).toBeGreaterThanOrEqual(resultados[i].probabilidade);
    }
  });

  it('informa que não há resultado relevante quando o texto não se parece com nada', () => {
    const resultados = buscarUas(indice, 'xyzzy qwerty', null);
    expect(temResultadoRelevante(resultados)).toBe(false);
  });

  it('ignora lançamentos do histórico indicados pelo chamador (avaliação deixa-um-de-fora)', () => {
    const resultados = buscarUas(indice, 'locação de veículos', null, undefined, (h) => h.descricao === 'Locação de veículos');
    expect(resultados[0].motivo.tipo).not.toBe('historico');
  });
});

describe('insumos do UAU no texto da UA', () => {
  const insumoUau = ['P7167 (antivírus)', 'P7172 (locação notebooks/celulares)', 'P6720'].join(String.fromCharCode(10));

  it('extrai só a descrição entre parênteses e ignora insumo sem descrição', () => {
    expect(descricoesInsumo(insumoUau)).toEqual(['antivírus', 'locação notebooks/celulares']);
    expect(descricoesInsumo(null)).toEqual([]);
  });

  it('inclui as descrições dos insumos no texto e nos fragmentos da UA', () => {
    const ua: UaParaBusca = { id: 9, codigo: 'HP.TI.2003', descricao: 'DESPESAS DE TI', setorNome: 'TI', apropriacao: 'Internet', insumoUau };
    expect(textoDaUa(ua)).toContain('Insumos: antivírus; locação notebooks/celulares.');
    expect(fragmentosDaUa(ua)).toContain('DESPESAS DE TI: locação notebooks/celulares');
  });

  it('encontra a UA pelo assunto que só aparece nos insumos', () => {
    const lista: UaParaBusca[] = [
      { id: 1, codigo: 'HP.TI.2003', descricao: 'DESPESAS DE TI', setorNome: 'TI', apropriacao: 'Custos gerais', insumoUau },
      { id: 2, codigo: 'HP.DC.2001', descricao: 'DIREÇÃO DO CONTRATO', setorNome: 'DC', apropriacao: 'Salário de diretores' },
    ];
    const resultados = buscarUas(criarIndiceBuscaUa(lista, []), 'compra de antivírus', null);
    expect(resultados[0].ua.codigo).toBe('HP.TI.2003');
  });
});
