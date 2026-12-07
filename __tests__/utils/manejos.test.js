import {
  manejoAtrasado,
  montarManejo,
  validarManejo,
  valoresIniciaisManejo,
} from '../../src/utils/manejos';

describe('validarManejo', () => {
  const ok = { tipo: 'vacina', produto: 'Raiva', data: '2026-12-01' };

  test('formulário completo não tem erros', () => {
    expect(validarManejo(ok)).toEqual({});
  });

  test('produto vazio ou só espaços é obrigatório', () => {
    expect(validarManejo({ ...ok, produto: '   ' }).produto).toBe('Informe o produto.');
    expect(validarManejo({ ...ok, produto: '' }).produto).toBe('Informe o produto.');
  });

  test('data é obrigatória; próxima data não', () => {
    expect(validarManejo({ ...ok, data: null }).data).toBe('Informe a data.');
    expect(validarManejo({ ...ok, proximaData: null })).toEqual({});
  });

  test('tipo é obrigatório', () => {
    expect(validarManejo({ ...ok, tipo: null }).tipo).toBe('Escolha o tipo.');
  });
});

describe('montarManejo', () => {
  test('apara o produto e liga ao animal', () => {
    expect(
      montarManejo(
        { tipo: 'vacina', produto: '  Raiva ', data: '2026-12-01', proximaData: '2027-12-01' },
        'a1',
      ),
    ).toEqual({
      animalId: 'a1',
      tipo: 'vacina',
      produto: 'Raiva',
      data: '2026-12-01',
      proximaData: '2027-12-01',
    });
  });

  test('próxima data em branco vira null (a edição apaga a antiga)', () => {
    expect(montarManejo({ tipo: 'vermifugo', produto: 'X', data: '2026-12-01', proximaData: '' }, 'a1').proximaData).toBeNull();
    expect(montarManejo({ tipo: 'vermifugo', produto: 'X', data: '2026-12-01' }, 'a1').proximaData).toBeNull();
  });

  test('produto vazio lança erro (valide antes de montar)', () => {
    expect(() => montarManejo({ tipo: 'vacina', produto: ' ', data: '2026-12-01' }, 'a1')).toThrow();
  });
});

describe('valoresIniciaisManejo', () => {
  test('novo: vacina, data de hoje informada, sem próxima data', () => {
    expect(valoresIniciaisManejo(null, '2026-12-07')).toEqual({
      tipo: 'vacina',
      produto: '',
      data: '2026-12-07',
      proximaData: null,
    });
  });

  test('edição: devolve o que está salvo', () => {
    expect(
      valoresIniciaisManejo(
        { tipo: 'vermifugo', produto: 'Ivermectina', data: '2026-11-01', proximaData: undefined },
        '2026-12-07',
      ),
    ).toEqual({ tipo: 'vermifugo', produto: 'Ivermectina', data: '2026-11-01', proximaData: null });
  });
});

describe('manejoAtrasado', () => {
  const animal = { id: 'a1', brinco: '012', status: 'ativo' };
  const hoje = '2026-12-07';
  const raiva1 = { id: 'm1', animalId: 'a1', tipo: 'vacina', produto: 'Raiva', data: '2025-12-01', proximaData: '2026-12-01' };

  test('dose mais recente da série com próxima data no passado está atrasada', () => {
    expect(manejoAtrasado(raiva1, [raiva1], animal, hoje)).toBe(true);
  });

  test('nova dose da mesma série com próxima data futura encerra o atraso das duas', () => {
    const raiva2 = { id: 'm2', animalId: 'a1', tipo: 'vacina', produto: ' raiva ', data: '2026-12-05', proximaData: '2027-12-05' };
    expect(manejoAtrasado(raiva1, [raiva1, raiva2], animal, hoje)).toBe(false);
    expect(manejoAtrasado(raiva2, [raiva1, raiva2], animal, hoje)).toBe(false);
  });

  test('só a dose mais recente da série é destacada', () => {
    const raiva2 = { id: 'm2', animalId: 'a1', tipo: 'vacina', produto: 'Raiva', data: '2026-06-01', proximaData: '2026-11-01' };
    expect(manejoAtrasado(raiva1, [raiva1, raiva2], animal, hoje)).toBe(false);
    expect(manejoAtrasado(raiva2, [raiva1, raiva2], animal, hoje)).toBe(true);
  });

  test('vermífugo novo de outro produto encerra o anterior (rodízio)', () => {
    const v1 = { id: 'v1', animalId: 'a1', tipo: 'vermifugo', produto: 'A', data: '2026-01-01', proximaData: '2026-02-01' };
    const v2 = { id: 'v2', animalId: 'a1', tipo: 'vermifugo', produto: 'B', data: '2026-03-01', proximaData: null };
    expect(manejoAtrasado(v1, [v1, v2], animal, hoje)).toBe(false);
  });

  test('sem próxima data, ou ainda no prazo, não está atrasado', () => {
    const sem = { ...raiva1, proximaData: null };
    const futuro = { ...raiva1, proximaData: '2026-12-10' };
    expect(manejoAtrasado(sem, [sem], animal, hoje)).toBe(false);
    expect(manejoAtrasado(futuro, [futuro], animal, hoje)).toBe(false);
  });

  test('animal vendido não gera alerta', () => {
    expect(manejoAtrasado(raiva1, [raiva1], { ...animal, status: 'vendido' }, hoje)).toBe(false);
  });
});
