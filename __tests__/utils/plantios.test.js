import { STATUS_PLANTIO, TIPOS_ATIVIDADE } from '../../src/constantes';
import { colheitasProximas } from '../../src/utils/painel';
import {
  CULTURAS_SUGERIDAS,
  FILTRO_NAO_COLHIDOS,
  filtrarPlantios,
  formatarArea,
  montarAtividade,
  montarPlantio,
  preenchidoVendaColheita,
  subtituloPlantio,
  validarAtividade,
  validarPlantio,
  valoresIniciaisAtividade,
  valoresIniciaisPlantio,
} from '../../src/utils/plantios';
import { TODAS } from '../../src/utils/animais';

const base = {
  cultura: 'Feijão',
  areaHa: '1,5',
  local: 'Roçado de baixo',
  dataPlantio: '2026-12-01',
  previsaoColheita: '2027-01-10',
  status: 'plantado',
};

describe('validarPlantio', () => {
  test('formulário completo não tem erros', () => {
    expect(validarPlantio(base)).toEqual({});
  });
  test('cultura é obrigatória (espaços não valem)', () => {
    expect(validarPlantio({ ...base, cultura: '  ' }).cultura).toBe('Informe a cultura.');
  });
  test('data de plantio é obrigatória', () => {
    expect(validarPlantio({ ...base, dataPlantio: null }).dataPlantio).toBe('Informe a data de plantio.');
  });
  test('área é opcional, mas preenchida precisa ser número maior que zero', () => {
    expect(validarPlantio({ ...base, areaHa: '' })).toEqual({});
    expect(validarPlantio({ ...base, areaHa: 'abc' }).areaHa).toBeTruthy();
    expect(validarPlantio({ ...base, areaHa: '0' }).areaHa).toBeTruthy();
    expect(validarPlantio({ ...base, areaHa: '-2' }).areaHa).toBeTruthy();
  });
});

describe('montarPlantio', () => {
  test('converte e apara os campos', () => {
    expect(montarPlantio({ ...base, cultura: '  Feijão ', local: ' Roçado ' })).toEqual({
      cultura: 'Feijão',
      areaHa: 1.5,
      local: 'Roçado',
      dataPlantio: '2026-12-01',
      previsaoColheita: '2027-01-10',
      status: 'plantado',
    });
  });
  test('opcionais limpos viram null (a edição apaga o valor antigo)', () => {
    const p = montarPlantio({ ...base, areaHa: '', local: ' ', previsaoColheita: null });
    expect(p.areaHa).toBeNull();
    expect(p.local).toBeNull();
    expect(p.previsaoColheita).toBeNull();
  });
  test('cultura vazia lança erro', () => {
    expect(() => montarPlantio({ ...base, cultura: ' ' })).toThrow();
  });
  test('status gravado é sempre um valor de STATUS_PLANTIO', () => {
    const validos = STATUS_PLANTIO.map((s) => s.valor);
    for (const valor of validos) expect(validos).toContain(montarPlantio({ ...base, status: valor }).status);
  });
});

describe('valoresIniciaisPlantio', () => {
  test('novo plantio: planejado, data de hoje, área vazia', () => {
    expect(valoresIniciaisPlantio(null, '2026-12-07')).toEqual({
      cultura: '',
      areaHa: '',
      local: '',
      dataPlantio: '2026-12-07',
      previsaoColheita: null,
      status: 'planejado',
    });
  });
  test('edição devolve a área com vírgula', () => {
    const v = valoresIniciaisPlantio({ cultura: 'Milho', areaHa: 2.5, dataPlantio: '2026-11-01', status: 'colhido' }, 'x');
    expect(v.areaHa).toBe('2,5');
    expect(v.status).toBe('colhido');
    expect(v.local).toBe('');
  });
});

describe('atividades', () => {
  test('validação: tipo e data obrigatórios', () => {
    expect(validarAtividade({ tipo: 'irrigacao', data: '2026-12-01' })).toEqual({});
    expect(validarAtividade({ tipo: null, data: null })).toEqual({
      tipo: 'Escolha o tipo.',
      data: 'Informe a data.',
    });
  });
  test('montarAtividade guarda plantioId e obs null quando vazia', () => {
    expect(montarAtividade({ tipo: 'adubacao', data: '2026-12-02', obs: ' esterco ' }, 'p1')).toEqual({
      plantioId: 'p1',
      tipo: 'adubacao',
      data: '2026-12-02',
      obs: 'esterco',
    });
    expect(montarAtividade({ tipo: 'outro', data: '2026-12-02', obs: '' }, 'p1').obs).toBeNull();
  });
  test('valores iniciais: tipo válido de TIPOS_ATIVIDADE e data de hoje', () => {
    const v = valoresIniciaisAtividade(null, '2026-12-07');
    expect(TIPOS_ATIVIDADE.map((t) => t.valor)).toContain(v.tipo);
    expect(v.data).toBe('2026-12-07');
    expect(valoresIniciaisAtividade({ tipo: 'colheita', data: '2026-12-01', obs: 'x' }, 'h')).toEqual({
      tipo: 'colheita',
      data: '2026-12-01',
      obs: 'x',
    });
  });
});

describe('filtrarPlantios', () => {
  const lista = [
    { id: 'a', cultura: 'Milho', status: 'colhido', dataPlantio: '2026-01-01' },
    { id: 'b', cultura: 'Feijão', status: 'plantado', dataPlantio: '2026-11-01', previsaoColheita: '2027-02-01' },
    { id: 'c', cultura: 'Palma', status: 'planejado', dataPlantio: '2026-12-20' },
    { id: 'd', cultura: 'Sorgo', status: 'plantado', dataPlantio: '2026-11-01', previsaoColheita: '2027-01-10' },
  ];
  test('padrão: não colhidos, colheita mais próxima primeiro e sem previsão por último', () => {
    expect(filtrarPlantios(lista, FILTRO_NAO_COLHIDOS).map((p) => p.id)).toEqual(['d', 'b', 'c']);
  });
  test('por status específico', () => {
    expect(filtrarPlantios(lista, 'colhido').map((p) => p.id)).toEqual(['a']);
    expect(filtrarPlantios(lista, 'planejado').map((p) => p.id)).toEqual(['c']);
  });
  test('Todos inclui colhidos, que ficam por último', () => {
    expect(filtrarPlantios(lista, TODAS).map((p) => p.id)).toEqual(['d', 'b', 'c', 'a']);
  });
  test('não altera a lista original', () => {
    const copia = [...lista];
    filtrarPlantios(lista, TODAS);
    expect(lista).toEqual(copia);
  });
});

describe('textos', () => {
  test('formatarArea usa vírgula', () => {
    expect(formatarArea(1.5)).toBe('1,5 ha');
    expect(formatarArea(2)).toBe('2 ha');
    expect(formatarArea(null)).toBe('');
  });
  test('subtítulo junta cultura-status, área e previsão', () => {
    expect(
      subtituloPlantio({ cultura: 'Feijão', areaHa: 1.5, previsaoColheita: '2027-01-10', status: 'plantado' }),
    ).toBe('Feijão · 1,5 ha · Colheita prevista 10/01/2027');
  });
  test('subtítulo omite o que falta', () => {
    expect(subtituloPlantio({ cultura: 'Milho', status: 'planejado' })).toBe('Milho');
  });
  test('colhido não mostra "Colheita prevista"', () => {
    expect(subtituloPlantio({ cultura: 'Milho', areaHa: 1, previsaoColheita: '2027-01-10', status: 'colhido' })).toBe(
      'Milho · 1 ha',
    );
  });
  test('sugestões de cultura', () => {
    expect(CULTURAS_SUGERIDAS.map((c) => c.valor)).toEqual([
      'Feijão', 'Milho', 'Mandioca', 'Palma', 'Sorgo', 'Melancia',
    ]);
  });
});

describe('venda da colheita', () => {
  test('preenchido exato do brief', () => {
    expect(preenchidoVendaColheita({ id: 'p1', cultura: 'Feijão' }, '2026-12-07')).toEqual({
      tipo: 'entrada',
      categoria: 'Venda de produção',
      origem: 'roca',
      refId: 'p1',
      descricao: 'Venda de Feijão',
      data: '2026-12-07',
    });
  });
});

describe('painel', () => {
  test('colheita em até 30 dias, não colhida, é contada por colheitasProximas', () => {
    const plantios = [
      { id: 'a', status: 'plantado', previsaoColheita: '2026-12-20' },
      { id: 'b', status: 'colhido', previsaoColheita: '2026-12-20' },
      { id: 'c', status: 'plantado', previsaoColheita: '2027-03-01' },
      { id: 'd', status: 'planejado' },
    ];
    expect(colheitasProximas(plantios, '2026-12-07').map((p) => p.id)).toEqual(['a']);
  });
});
