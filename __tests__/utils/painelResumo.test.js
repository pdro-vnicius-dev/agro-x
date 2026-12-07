import { montarPainel, textoEspecies } from '../../src/utils/painelResumo';

const HOJE = '2026-12-07';
const animal = (over) => ({ id: 'a1', brinco: '012', especie: 'caprino', sexo: 'macho', status: 'ativo', ...over });
const vacinaAtrasada = {
  id: 'm1', animalId: 'a1', tipo: 'vacina', produto: 'Raiva', data: '2026-01-01', proximaData: '2026-11-01',
};
const vazio = { animais: [], manejos: [], plantios: [], lancamentos: [], hoje: HOJE };

describe('textoEspecies', () => {
  it('usa plural correto e ordena pela lista de espécies', () => {
    expect(textoEspecies({ caprino: 12, ovino: 3 })).toBe('12 caprinos · 3 ovinos');
    expect(textoEspecies({ ovino: 1, caprino: 1 })).toBe('1 caprino · 1 ovino');
    expect(textoEspecies({ bovino: 2, outro: 1 })).toBe('2 bovinos · 1 outro');
  });
  it('sem animais devolve texto vazio', () => {
    expect(textoEspecies({})).toBe('');
  });
});

describe('montarPainel', () => {
  it('Step 3: animal ativo com vacina atrasada gera exatamente 1 dose atrasada', () => {
    const p = montarPainel({ ...vazio, animais: [animal()], manejos: [vacinaAtrasada] });
    expect(p.atrasados).toHaveLength(1);
    expect(p.atrasados[0]).toMatchObject({ animalId: 'a1', brinco: '012', produto: 'Raiva', proximaData: '2026-11-01' });
    expect(p.proximos).toHaveLength(0);
  });

  it('Step 4: sem o animal, volta a 0', () => {
    const p = montarPainel({ ...vazio, animais: [], manejos: [vacinaAtrasada] });
    expect(p.atrasados).toHaveLength(0);
    expect(p.animais.total).toBe(0);
  });

  it('conta animais, espécies, partos, colheitas e saldo do mês', () => {
    const p = montarPainel({
      hoje: HOJE,
      animais: [
        animal({ id: 'a1' }),
        animal({ id: 'a2', especie: 'ovino', sexo: 'femea', previsaoParto: '2026-12-20' }),
        animal({ id: 'a3', status: 'vendido' }),
      ],
      manejos: [],
      plantios: [{ id: 'p1', status: 'plantado', previsaoColheita: '2027-01-02' }],
      lancamentos: [
        { tipo: 'entrada', data: '2026-12-01', valorCentavos: 10000 },
        { tipo: 'saida', data: '2026-12-02', valorCentavos: 2500 },
        { tipo: 'entrada', data: '2026-11-30', valorCentavos: 99900 },
      ],
    });
    expect(p.animais.total).toBe(2);
    expect(p.animais.subtitulo).toBe('1 caprino · 1 ovino');
    expect(p.partos).toBe(1);
    expect(p.colheitas).toBe(1);
    expect(p.saldoMes).toBe(7500);
  });

  it('próximos 7 dias ficam separados dos atrasados', () => {
    const proximo = { ...vacinaAtrasada, id: 'm2', produto: 'Clostridiose', proximaData: '2026-12-10' };
    const p = montarPainel({ ...vazio, animais: [animal()], manejos: [proximo] });
    expect(p.atrasados).toHaveLength(0);
    expect(p.proximos).toHaveLength(1);
  });
});
