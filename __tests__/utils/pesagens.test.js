import {
  dadosGraficoPeso,
  formatarPeso,
  ganhoMedioDiario,
  montarPesagem,
  textoGanhoMedio,
  validarPesagem,
  valoresIniciaisPesagem,
} from '../../src/utils/pesagens';

describe('ganhoMedioDiario', () => {
  it('usa primeira e última pesagem por data', () => {
    expect(ganhoMedioDiario([
      { data: '2026-12-01', pesoKg: 26 },
      { data: '2026-11-01', pesoKg: 20 },
    ])).toBe(0.2);
  });
  it('null com menos de duas pesagens', () => {
    expect(ganhoMedioDiario([{ data: '2026-12-01', pesoKg: 26 }])).toBeNull();
    expect(ganhoMedioDiario([])).toBeNull();
  });
  it('null com mesma data', () => {
    expect(ganhoMedioDiario([
      { data: '2026-12-01', pesoKg: 26 },
      { data: '2026-12-01', pesoKg: 27 },
    ])).toBeNull();
  });
  it('não muta a entrada', () => {
    const p = [{ data: '2026-12-01', pesoKg: 26 }, { data: '2026-11-01', pesoKg: 20 }];
    ganhoMedioDiario(p);
    expect(p[0].data).toBe('2026-12-01');
  });
});

describe('validarPesagem', () => {
  test('data e peso válidos não têm erros', () => {
    expect(validarPesagem({ data: '2026-12-01', peso: '32,5' })).toEqual({});
  });

  test('peso precisa ser número maior que zero', () => {
    for (const peso of ['', '  ', 'abc', '0', '-3', '0,0']) {
      expect(validarPesagem({ data: '2026-12-01', peso }).peso).toBe('Informe o peso em kg, maior que zero.');
    }
  });

  test('data é obrigatória', () => {
    expect(validarPesagem({ data: null, peso: '30' }).data).toBe('Informe a data.');
  });
});

describe('montarPesagem', () => {
  test('converte o peso com vírgula e liga ao animal', () => {
    expect(montarPesagem({ data: '2026-12-01', peso: ' 32,5 ' }, 'a1')).toEqual({
      animalId: 'a1',
      data: '2026-12-01',
      pesoKg: 32.5,
    });
  });

  test('peso inválido lança erro (valide antes de montar)', () => {
    expect(() => montarPesagem({ data: '2026-12-01', peso: '0' }, 'a1')).toThrow();
  });
});

describe('valoresIniciaisPesagem', () => {
  test('novo: data de hoje e peso vazio', () => {
    expect(valoresIniciaisPesagem(null, '2026-12-07')).toEqual({ data: '2026-12-07', peso: '' });
  });

  test('edição: peso volta com vírgula', () => {
    expect(valoresIniciaisPesagem({ data: '2026-11-01', pesoKg: 32.5 }, '2026-12-07')).toEqual({
      data: '2026-11-01',
      peso: '32,5',
    });
  });
});

describe('dadosGraficoPeso', () => {
  const p = (data, pesoKg) => ({ data, pesoKg });

  test('ordena do mais antigo ao mais novo com rótulo DD/MM', () => {
    expect(dadosGraficoPeso([p('2026-12-10', 30), p('2026-11-05', 25)])).toEqual([
      { rotulo: '05/11', valor: 25 },
      { rotulo: '10/12', valor: 30 },
    ]);
  });

  test('mantém só as 8 mais recentes', () => {
    const muitas = Array.from({ length: 10 }, (_, i) => p(`2026-01-${10 + i}`, 10 + i));
    const dados = dadosGraficoPeso(muitas);
    expect(dados).toHaveLength(8);
    expect(dados[0].valor).toBe(12);
    expect(dados[7].valor).toBe(19);
  });

  test('sem pesagens devolve lista vazia e não altera a entrada', () => {
    expect(dadosGraficoPeso([])).toEqual([]);
    const entrada = [p('2026-12-10', 30), p('2026-11-05', 25)];
    dadosGraficoPeso(entrada);
    expect(entrada[0].data).toBe('2026-12-10');
  });
});

describe('textoGanhoMedio', () => {
  test('mostra g/dia arredondado', () => {
    // 2,5 kg em 10 dias = 250 g/dia
    expect(textoGanhoMedio([{ data: '2026-11-01', pesoKg: 20 }, { data: '2026-11-11', pesoKg: 22.5 }])).toBe(
      'Ganho médio: 250 g/dia',
    );
    // 1 kg em 3 dias = 333,33 g/dia
    expect(textoGanhoMedio([{ data: '2026-11-01', pesoKg: 20 }, { data: '2026-11-04', pesoKg: 21 }])).toBe(
      'Ganho médio: 333 g/dia',
    );
  });

  test('perda de peso aparece negativa', () => {
    expect(textoGanhoMedio([{ data: '2026-11-01', pesoKg: 22 }, { data: '2026-11-11', pesoKg: 21 }])).toBe(
      'Ganho médio: -100 g/dia',
    );
  });

  test('com menos de 2 pesagens (ou no mesmo dia) explica o que falta', () => {
    const aviso = 'Ganho médio: precisa de 2 pesagens em dias diferentes';
    expect(textoGanhoMedio([])).toBe(aviso);
    expect(textoGanhoMedio([{ data: '2026-11-01', pesoKg: 20 }])).toBe(aviso);
    expect(textoGanhoMedio([{ data: '2026-11-01', pesoKg: 20 }, { data: '2026-11-01', pesoKg: 21 }])).toBe(aviso);
  });
});

describe('formatarPeso', () => {
  test('vírgula decimal e unidade', () => {
    expect(formatarPeso(32.5)).toBe('32,5 kg');
    expect(formatarPeso(30)).toBe('30 kg');
  });
});
