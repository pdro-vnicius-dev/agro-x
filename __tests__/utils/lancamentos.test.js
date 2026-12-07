import { CATEGORIAS_LANCAMENTO } from '../../src/constantes';
import { formatarMoeda, paraCentavos } from '../../src/utils/moeda';
import { resumoMes } from '../../src/utils/painel';
import {
  centavosParaTexto,
  filtrarLancamentos,
  mesAnterior,
  mesProximo,
  montarLancamento,
  trocarTipo,
  validarLancamento,
  valoresIniciaisLancamento,
} from '../../src/utils/lancamentos';

const base = { tipo: 'saida', valor: '12,50', categoria: 'Ração', data: '2026-12-07', origem: 'geral', descricao: '', refId: '' };

describe('montarLancamento', () => {
  it('converte valor em centavos e apara a descrição', () => {
    expect(montarLancamento({ ...base, descricao: '  Saco de ração  ' })).toEqual({
      tipo: 'saida',
      categoria: 'Ração',
      valorCentavos: 1250,
      data: '2026-12-07',
      origem: 'geral',
      descricao: 'Saco de ração',
    });
  });
  it('origem vazia vira geral', () => {
    expect(montarLancamento({ ...base, origem: '' }).origem).toBe('geral');
  });
  it('mantém refId só quando presente', () => {
    expect(montarLancamento(base)).not.toHaveProperty('refId');
    expect(montarLancamento({ ...base, refId: 'abc' }).refId).toBe('abc');
  });
  it('recusa valor inválido ou zero', () => {
    expect(() => montarLancamento({ ...base, valor: '' })).toThrow();
    expect(() => montarLancamento({ ...base, valor: '0' })).toThrow();
    expect(() => montarLancamento({ ...base, valor: 'abc' })).toThrow();
  });
});

describe('validarLancamento', () => {
  it('sem erros quando completo', () => {
    expect(validarLancamento(base)).toEqual({});
  });
  it('exige valor > 0, categoria e data', () => {
    const erros = validarLancamento({ ...base, valor: '0', categoria: '', data: '' });
    expect(Object.keys(erros).sort()).toEqual(['categoria', 'data', 'valor']);
  });
});

describe('meses', () => {
  it('anterior e próximo no mesmo ano', () => {
    expect(mesAnterior('2026-05')).toBe('2026-04');
    expect(mesProximo('2026-05')).toBe('2026-06');
  });
  it('vira o ano', () => {
    expect(mesAnterior('2026-01')).toBe('2025-12');
    expect(mesProximo('2026-12')).toBe('2027-01');
  });
});

describe('filtrarLancamentos', () => {
  const itens = [
    { id: 'a', data: '2026-12-01', origem: 'geral' },
    { id: 'b', data: '2026-12-20', origem: 'rebanho' },
    { id: 'c', data: '2026-11-30', origem: 'rebanho' },
    { id: 'd', data: '2026-12-10', origem: 'rebanho' },
  ];
  it('só o mês, mais recentes primeiro', () => {
    expect(filtrarLancamentos(itens, '2026-12', 'todas').map((i) => i.id)).toEqual(['b', 'd', 'a']);
  });
  it('filtra por origem', () => {
    expect(filtrarLancamentos(itens, '2026-12', 'rebanho').map((i) => i.id)).toEqual(['b', 'd']);
    expect(filtrarLancamentos(itens, '2026-12', 'roca')).toEqual([]);
  });
});

describe('trocarTipo', () => {
  it('limpa categoria que não existe no novo tipo', () => {
    const r = trocarTipo({ ...base, tipo: 'saida', categoria: 'Ração' }, 'entrada');
    expect(r.tipo).toBe('entrada');
    expect(r.categoria).toBe('');
  });
  it('mantém categoria que existe nos dois tipos', () => {
    expect(trocarTipo({ ...base, categoria: 'Outros' }, 'entrada').categoria).toBe('Outros');
  });
  it('categorias de cada tipo existem', () => {
    expect(CATEGORIAS_LANCAMENTO.entrada.length).toBeGreaterThan(0);
  });
});

describe('valoresIniciaisLancamento', () => {
  it('novo sem preenchido usa padrões', () => {
    expect(valoresIniciaisLancamento(null, null, '2026-12-07')).toEqual({
      tipo: 'saida', valor: '', categoria: '', data: '2026-12-07', origem: 'geral', descricao: '', refId: '',
    });
  });
  it('aplica preenchido, com valor formatado quando vier', () => {
    const v = valoresIniciaisLancamento(
      null,
      { tipo: 'entrada', categoria: 'Venda de animal', origem: 'rebanho', refId: 'x1', descricao: 'Venda', data: '2026-12-01', valorCentavos: 123456 },
      '2026-12-07',
    );
    expect(v).toEqual({
      tipo: 'entrada', valor: '1.234,56', categoria: 'Venda de animal', data: '2026-12-01', origem: 'rebanho', descricao: 'Venda', refId: 'x1',
    });
  });
  it('preenchido sem valor deixa o campo vazio', () => {
    expect(valoresIniciaisLancamento(null, { tipo: 'entrada', data: '2026-12-01' }, 'h').valor).toBe('');
  });
  it('edição vem do documento salvo', () => {
    const v = valoresIniciaisLancamento(
      { tipo: 'saida', valorCentavos: 20000, categoria: 'Ração', data: '2026-12-02', origem: 'roca' },
      null,
      'h',
    );
    expect(v).toMatchObject({ valor: '200,00', origem: 'roca', descricao: '', refId: '' });
  });
});

describe('centavosParaTexto', () => {
  it('formata sem o prefixo R$', () => {
    expect(centavosParaTexto(103456)).toBe('1.034,56');
  });
});

describe('Step 4 do brief', () => {
  it('entrada 1.234,56 e saída 200 dão saldo R$ 1.034,56', () => {
    const lancs = [
      { tipo: 'entrada', valorCentavos: paraCentavos('1.234,56'), data: '2026-12-05' },
      { tipo: 'saida', valorCentavos: paraCentavos('200'), data: '2026-12-06' },
    ];
    const { saldo } = resumoMes(lancs, '2026-12');
    expect(saldo).toBe(103456);
    expect(formatarMoeda(saldo)).toBe('R$ 1.034,56');
  });
});
