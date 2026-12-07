import { PESQUISAS_PRECO } from '../../src/constantes';
import {
  chavePeriodo,
  dadosGraficoPreco,
  itemDe,
  mediasPorPeriodo,
  montarPreco,
  pesquisaDe,
  resumoItem,
  rotuloPeriodo,
  textoVariacao,
  validarPreco,
  valoresIniciaisPreco,
  variacaoPreco,
} from '../../src/utils/precos';

const TRES = [
  { data: '2026-11-24', precoCentavos: 310000 },
  { data: '2026-12-01', precoCentavos: 300000 },
  { data: '2026-12-03', precoCentavos: 320000 },
];

describe('catálogo PESQUISAS_PRECO', () => {
  test('6 pesquisas com 3, 12, 10, 6, 7 e 5 itens, todos com unidade', () => {
    expect(PESQUISAS_PRECO.map((p) => p.valor)).toEqual(['animais', 'hortalicas', 'frutas', 'graos', 'laticinios', 'outros']);
    expect(PESQUISAS_PRECO.map((p) => p.itens.length)).toEqual([3, 12, 10, 6, 7, 5]);
    PESQUISAS_PRECO.forEach((p) => p.itens.forEach((i) => expect(i.unidade).toBeTruthy()));
  });
  test('frutas e outros com todos os itens em kg', () => {
    ['frutas', 'outros'].forEach((v) => pesquisaDe(v).itens.forEach((i) => expect(i.unidade).toBe('kg')));
  });
  test('nenhum valor de item repetido no catálogo inteiro', () => {
    const valores = PESQUISAS_PRECO.flatMap((p) => p.itens.map((i) => i.valor));
    expect(new Set(valores).size).toBe(valores.length);
  });
  test('local nulo em grãos e laticínios', () => {
    expect(pesquisaDe('graos').local).toBeNull();
    expect(pesquisaDe('laticinios').local).toBeNull();
  });
  test('pesquisaDe e itemDe devolvem undefined quando não existe', () => {
    expect(pesquisaDe('nada')).toBeUndefined();
    expect(itemDe('animais', 'nada')).toBeUndefined();
    expect(itemDe('animais', 'gado-nelore').unidade).toBe('cabeça');
  });
});

describe('chavePeriodo', () => {
  test('semanal: segunda-feira da semana', () => {
    expect(chavePeriodo('2026-12-07', 'semanal')).toBe('2026-12-07');
    expect(chavePeriodo('2026-12-06', 'semanal')).toBe('2026-11-30');
    expect(chavePeriodo('2026-12-13', 'semanal')).toBe('2026-12-07');
    expect(chavePeriodo('2026-01-01', 'semanal')).toBe('2025-12-29');
  });
  test('mensal: AAAA-MM', () => {
    expect(chavePeriodo('2026-12-07', 'mensal')).toBe('2026-12');
  });
});

describe('rotuloPeriodo', () => {
  test('semanal dd/mm e mensal mês/ano', () => {
    expect(rotuloPeriodo('2026-11-30', 'semanal')).toBe('30/11');
    expect(rotuloPeriodo('2026-12', 'mensal')).toBe('dez/26');
  });
});

describe('mediasPorPeriodo', () => {
  test('agrupa por semana, em ordem crescente', () => {
    const m = mediasPorPeriodo(TRES, 'semanal');
    expect(m.map((x) => x.chave)).toEqual(['2026-11-23', '2026-11-30']);
    expect(m.map((x) => x.mediaCentavos)).toEqual([310000, 310000]);
    expect(m.map((x) => x.quantidade)).toEqual([1, 2]);
    expect(m[1].rotulo).toBe('30/11');
  });
  test('arredonda a média para centavo inteiro', () => {
    const m = mediasPorPeriodo(
      [{ data: '2026-12-07', precoCentavos: 101 }, { data: '2026-12-08', precoCentavos: 100 }],
      'semanal',
    );
    expect(m[0].mediaCentavos).toBe(101);
  });
});

describe('textoVariacao', () => {
  test('sem comparação, estável e setas', () => {
    expect(textoVariacao(null)).toBe('sem comparação');
    expect(textoVariacao({ percentual: 0.4 })).toBe('estável');
    expect(textoVariacao({ percentual: -0.99 })).toBe('estável');
    expect(textoVariacao({ percentual: 5.2 })).toBe('↑ 5,2%');
    expect(textoVariacao({ percentual: -1.6 })).toBe('↓ 1,6%');
    expect(textoVariacao({ percentual: 1 })).toBe('↑ 1,0%');
  });
});

describe('variacaoPreco', () => {
  const periodo = (chave, rotulo, mediaCentavos) => ({ chave, rotulo, mediaCentavos, quantidade: 1 });
  test('sem médias ou com uma só: null', () => {
    expect(variacaoPreco([])).toBeNull();
    expect(variacaoPreco([{ chave: '2026-12', rotulo: 'dez/26', mediaCentavos: 100, quantidade: 1 }])).toBeNull();
  });
  test('semanal: compara com a semana imediatamente anterior, 1 casa decimal', () => {
    const medias = [
      periodo('2026-11-23', '23/11', 310000),
      periodo('2026-11-30', '30/11', 320000),
      periodo('2026-12-07', '07/12', 315000),
    ];
    expect(variacaoPreco(medias)).toEqual({ percentual: -1.6, rotuloAnterior: '30/11' });
  });
  test('mensal: compara com o mês anterior, inclusive na virada do ano', () => {
    expect(variacaoPreco([periodo('2026-11', 'nov/26', 400), periodo('2026-12', 'dez/26', 450)]))
      .toEqual({ percentual: 12.5, rotuloAnterior: 'nov/26' });
    expect(variacaoPreco([periodo('2025-12', 'dez/25', 400), periodo('2026-01', 'jan/26', 300)]))
      .toEqual({ percentual: -25, rotuloAnterior: 'dez/25' });
  });
  test('período anterior sem registro: null, nunca compara com um mais antigo', () => {
    expect(variacaoPreco([periodo('2026-11-23', '23/11', 300000), periodo('2026-12-07', '07/12', 315000)])).toBeNull();
    expect(variacaoPreco([periodo('2026-10', 'out/26', 400), periodo('2026-12', 'dez/26', 450)])).toBeNull();
  });
  test('preço igual: 0 (sem zero negativo); arredonda antes do limite de estável', () => {
    expect(variacaoPreco([periodo('2026-11', 'nov/26', 380), periodo('2026-12', 'dez/26', 380)]))
      .toEqual({ percentual: 0, rotuloAnterior: 'nov/26' });
    // 0,96% → 1,0 (a tela mostra "↑ 1,0%", não "estável").
    expect(variacaoPreco([periodo('2026-11', 'nov/26', 10000), periodo('2026-12', 'dez/26', 10096)]))
      .toEqual({ percentual: 1, rotuloAnterior: 'nov/26' });
  });
});

describe('resumoItem', () => {
  test('sem registros', () => {
    expect(resumoItem([], 'semanal')).toEqual({
      mediaCentavos: null,
      rotuloPeriodo: null,
      quantidade: 0,
      variacao: null,
    });
  });
  test('período mais recente', () => {
    expect(resumoItem(TRES, 'semanal')).toEqual({
      mediaCentavos: 310000,
      rotuloPeriodo: '30/11',
      quantidade: 2,
      variacao: { percentual: 0, rotuloAnterior: '23/11' },
    });
  });
});

describe('dadosGraficoPreco', () => {
  test('últimos 8 períodos, valor em reais', () => {
    const medias = Array.from({ length: 10 }, (_, i) => ({
      chave: `c${i}`,
      rotulo: `r${i}`,
      mediaCentavos: (i + 1) * 150,
      quantidade: 1,
    }));
    const dados = dadosGraficoPreco(medias);
    expect(dados).toHaveLength(8);
    expect(dados[0]).toEqual({ rotulo: 'r2', valor: 4.5 });
    expect(dados[7]).toEqual({ rotulo: 'r9', valor: 15 });
  });
});

describe('validarPreco', () => {
  const ok = { pesquisa: 'animais', item: 'gabiru', preco: '1.500', data: '2026-12-07' };
  test('tudo certo', () => {
    expect(validarPreco(ok, '2026-12-07')).toEqual({});
  });
  test('preço vazio ou zero', () => {
    expect(validarPreco({ ...ok, preco: '' }, '2026-12-07').preco).toBeTruthy();
    expect(validarPreco({ ...ok, preco: '0' }, '2026-12-07').preco).toBeTruthy();
  });
  test('data futura', () => {
    expect(validarPreco({ ...ok, data: '2026-12-08' }, '2026-12-07').data).toBeTruthy();
  });
  test('sem item', () => {
    expect(validarPreco({ ...ok, item: '' }, '2026-12-07').item).toBeTruthy();
  });
});

describe('montarPreco', () => {
  const valores = {
    pesquisa: 'animais',
    item: 'gado-nelore',
    preco: '1.500',
    data: '2026-12-07',
    local: '  ',
  };
  test('cria com unidade do catálogo e nome do perfil', () => {
    const doc = montarPreco(valores, { perfil: { nome: ' Maria ' } });
    expect(doc).toEqual({
      pesquisa: 'animais',
      item: 'gado-nelore',
      unidade: 'cabeça',
      precoCentavos: 150000,
      data: '2026-12-07',
      local: null,
      nomePesquisador: 'Maria',
    });
  });
  test('sem perfil: nomePesquisador nulo', () => {
    expect(montarPreco(valores).nomePesquisador).toBeNull();
  });
  test('editando: só preço, data e local', () => {
    const doc = montarPreco({ ...valores, local: 'Feira' }, { editando: true });
    expect(Object.keys(doc).sort()).toEqual(['data', 'local', 'precoCentavos']);
    expect(doc.local).toBe('Feira');
  });
  test('preço inválido lança', () => {
    expect(() => montarPreco({ ...valores, preco: '0' })).toThrow();
  });
});

describe('valoresIniciaisPreco', () => {
  test('novo: usa pesquisa, item e hoje', () => {
    expect(
      valoresIniciaisPreco(null, { pesquisa: 'graos', item: 'milho', hoje: '2026-12-07' }),
    ).toEqual({ pesquisa: 'graos', item: 'milho', preco: '', data: '2026-12-07', local: '' });
  });
  test('edição: preço em reais com vírgula', () => {
    const reg = { pesquisa: 'animais', item: 'gabiru', precoCentavos: 150050, data: '2026-12-01', local: 'Feira' };
    expect(valoresIniciaisPreco(reg, { hoje: '2026-12-07' })).toEqual({
      pesquisa: 'animais',
      item: 'gabiru',
      preco: '1500,50',
      data: '2026-12-01',
      local: 'Feira',
    });
  });
});
