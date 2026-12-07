import { calcularAlertas, chaveSerie } from '../../src/utils/alertas';

const HOJE = '2026-12-07';
const animais = [{ id: 'a1', brinco: '012', status: 'ativo' }];

function m(over) {
  return { id: Math.random().toString(36), animalId: 'a1', tipo: 'vacina', produto: 'Raiva', data: '2026-01-01', ...over };
}

describe('chaveSerie', () => {
  it('vermifugo ignora o produto', () => {
    expect(chaveSerie({ animalId: 'a1', tipo: 'vermifugo', produto: 'X' })).toBe('a1|vermifugo');
  });
  it('demais tipos usam produto normalizado', () => {
    expect(chaveSerie({ animalId: 'a1', tipo: 'vacina', produto: ' Ráiva ' })).toBe('a1|vacina|raiva');
  });
});

describe('calcularAlertas', () => {
  it('rodizio de vermifugo encerra a serie anterior', () => {
    const r = calcularAlertas([
      m({ tipo: 'vermifugo', produto: 'Ivermectina', data: '2026-09-01', proximaData: '2026-11-01' }),
      m({ tipo: 'vermifugo', produto: 'Albendazol', data: '2026-11-05', proximaData: '2027-01-05' }),
    ], animais, HOJE);
    expect(r).toEqual({ atrasados: [], proximos: [] });
  });

  it('vacinas diferentes sao series independentes', () => {
    const r = calcularAlertas([
      m({ produto: 'Raiva', data: '2026-06-01', proximaData: '2026-12-01' }),
      m({ produto: 'Clostridiose', data: '2026-12-05', proximaData: '2027-06-05' }),
    ], animais, HOJE);
    expect(r.atrasados).toHaveLength(1);
    expect(r.atrasados[0]).toEqual({ animalId: 'a1', brinco: '012', tipo: 'vacina', produto: 'Raiva', proximaData: '2026-12-01' });
    expect(r.proximos).toEqual([]);
  });

  it('produto normalizado agrupa a serie', () => {
    const r = calcularAlertas([
      m({ produto: 'Raiva ', data: '2026-01-01', proximaData: '2026-06-01' }),
      m({ produto: 'raiva', data: '2026-06-01', proximaData: '2027-06-01' }),
    ], animais, HOJE);
    expect(r).toEqual({ atrasados: [], proximos: [] });
  });

  it('dose sem proximaData encerra a serie', () => {
    const r = calcularAlertas([
      m({ data: '2026-01-01', proximaData: '2026-06-01' }),
      m({ data: '2026-06-01' }),
    ], animais, HOJE);
    expect(r).toEqual({ atrasados: [], proximos: [] });
  });

  it('limites da janela de 7 dias', () => {
    const f = (p) => calcularAlertas([m({ proximaData: p })], animais, HOJE);
    expect(f('2026-12-07').proximos).toHaveLength(1);
    expect(f('2026-12-14').proximos).toHaveLength(1);
    expect(f('2026-12-15')).toEqual({ atrasados: [], proximos: [] });
    const a = f('2026-12-06');
    expect(a.atrasados).toHaveLength(1);
    expect(a.proximos).toEqual([]);
  });

  it('ignora animais inativos e inexistentes', () => {
    const todos = [
      ...animais,
      { id: 'a2', brinco: '2', status: 'vendido' },
      { id: 'a3', brinco: '3', status: 'morto' },
    ];
    const r = calcularAlertas([
      m({ animalId: 'a2', proximaData: '2026-11-01' }),
      m({ animalId: 'a3', proximaData: '2026-11-01' }),
      m({ animalId: 'a9', proximaData: '2026-11-01' }),
    ], todos, HOJE);
    expect(r).toEqual({ atrasados: [], proximos: [] });
  });

  it('medicamento sem proximaData nao alerta', () => {
    const r = calcularAlertas([m({ tipo: 'medicamento', produto: 'Dipirona' })], animais, HOJE);
    expect(r).toEqual({ atrasados: [], proximos: [] });
  });

  it('empate de data fica com a maior proximaData e ordena por proximaData', () => {
    const r = calcularAlertas([
      m({ produto: 'A', data: '2026-06-01', proximaData: '' }),
      m({ produto: 'A', data: '2026-06-01', proximaData: '2026-12-03' }),
      m({ produto: 'B', data: '2026-06-01', proximaData: '2026-12-01' }),
    ], animais, HOJE);
    expect(r.atrasados.map((x) => x.produto)).toEqual(['B', 'A']);
  });
});
