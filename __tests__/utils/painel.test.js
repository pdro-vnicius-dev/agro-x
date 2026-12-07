import {
  contarAnimais, partosProximos, colheitasProximas, resumoMes, ordenarPorData,
} from '../../src/utils/painel';

describe('contarAnimais', () => {
  it('conta só ativos por espécie', () => {
    expect(contarAnimais([
      { especie: 'caprino', status: 'ativo' },
      { especie: 'caprino', status: 'vendido' },
      { especie: 'ovino', status: 'ativo' },
    ])).toEqual({ total: 2, porEspecie: { caprino: 1, ovino: 1 } });
  });
  it('lista vazia', () => {
    expect(contarAnimais([])).toEqual({ total: 0, porEspecie: {} });
  });
});

describe('partosProximos', () => {
  const animais = [
    { id: 'a', sexo: 'femea', status: 'ativo', previsaoParto: '2027-01-06' },
    { id: 'b', sexo: 'femea', status: 'ativo', previsaoParto: '2026-12-07' },
    { id: 'c', sexo: 'femea', status: 'ativo', previsaoParto: '2027-01-07' },
    { id: 'd', sexo: 'macho', status: 'ativo', previsaoParto: '2026-12-10' },
    { id: 'e', sexo: 'femea', status: 'vendido', previsaoParto: '2026-12-10' },
    { id: 'f', sexo: 'femea', status: 'ativo' },
  ];
  it('janela inclusiva e ordenada', () => {
    expect(partosProximos(animais, '2026-12-07').map((a) => a.id)).toEqual(['b', 'a']);
  });
});

describe('colheitasProximas', () => {
  it('exclui colhido e fora da janela', () => {
    const p = [
      { id: 'a', status: 'plantado', previsaoColheita: '2026-12-20' },
      { id: 'b', status: 'colhido', previsaoColheita: '2026-12-10' },
      { id: 'c', status: 'planejado', previsaoColheita: '2026-12-08' },
      { id: 'd', status: 'plantado', previsaoColheita: '2027-02-01' },
    ];
    expect(colheitasProximas(p, '2026-12-07').map((x) => x.id)).toEqual(['c', 'a']);
  });
});

describe('resumoMes', () => {
  it('soma entradas e saídas do mês', () => {
    expect(resumoMes([
      { tipo: 'entrada', valorCentavos: 50000, data: '2026-12-02' },
      { tipo: 'saida', valorCentavos: 12000, data: '2026-12-05' },
      { tipo: 'entrada', valorCentavos: 99900, data: '2026-11-30' },
    ], '2026-12')).toEqual({ entradas: 50000, saidas: 12000, saldo: 38000 });
  });
});

describe('ordenarPorData', () => {
  it('desc por padrão, sem mutar', () => {
    const itens = [{ data: '2026-01-01' }, { data: '2026-03-01' }, {}];
    const r = ordenarPorData(itens);
    expect(r.map((i) => i.data)).toEqual(['2026-03-01', '2026-01-01', undefined]);
    expect(itens[0].data).toBe('2026-01-01');
  });
  it('asc e campo custom', () => {
    const r = ordenarPorData([{ d: 'b' }, { d: 'a' }], 'd', false);
    expect(r.map((i) => i.d)).toEqual(['a', 'b']);
  });
});
