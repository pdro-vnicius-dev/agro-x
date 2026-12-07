import { montarRestricoes } from '../../src/utils/consultas';

describe('montarRestricoes', () => {
  test('consulta privada sempre filtra pelo uid', () => {
    expect(montarRestricoes({ uid: 'u1' })).toEqual([['where', 'uid', '==', 'u1']]);
  });

  test('filtros entram depois do uid, na ordem recebida', () => {
    expect(
      montarRestricoes({
        uid: 'u1',
        filtros: [
          ['animalId', '==', 'a1'],
          ['tipo', '==', 'vacina'],
        ],
      }),
    ).toEqual([
      ['where', 'uid', '==', 'u1'],
      ['where', 'animalId', '==', 'a1'],
      ['where', 'tipo', '==', 'vacina'],
    ]);
  });

  test('consulta pública não filtra pelo uid', () => {
    expect(montarRestricoes({ uid: 'u1', publica: true })).toEqual([]);
    expect(montarRestricoes({ uid: null, publica: true, filtros: [['ativo', '==', true]] })).toEqual([
      ['where', 'ativo', '==', true],
    ]);
  });

  test('pública aceita ordenação e limite', () => {
    expect(
      montarRestricoes({ uid: 'u1', publica: true, ordenarPor: ['criadoEm', 'desc'], limite: 50 }),
    ).toEqual([
      ['orderBy', 'criadoEm', 'desc'],
      ['limit', 50],
    ]);
  });

  test('ordenação sem direção vira crescente', () => {
    expect(montarRestricoes({ publica: true, ordenarPor: ['titulo'] })).toEqual([
      ['orderBy', 'titulo', 'asc'],
    ]);
  });

  test('limite também vale para consulta privada', () => {
    expect(montarRestricoes({ uid: 'u1', limite: 10 })).toEqual([
      ['where', 'uid', '==', 'u1'],
      ['limit', 10],
    ]);
  });

  test('ordenarPor sem publica lança erro (evita índice composto com o filtro de uid)', () => {
    expect(() => montarRestricoes({ uid: 'u1', ordenarPor: ['data', 'desc'] })).toThrow(/publica/);
  });

  test('consulta privada sem uid lança erro (nunca consulta sem o filtro de dono)', () => {
    expect(() => montarRestricoes({ uid: null })).toThrow(/uid/);
    expect(() => montarRestricoes({})).toThrow(/uid/);
  });
});

describe('montarRestricoes: valores de filtro inválidos', () => {
  test('valor undefined lança erro (JSON.stringify o viraria null e a consulta voltaria vazia)', () => {
    expect(() => montarRestricoes({ uid: 'u1', filtros: [['animalId', '==', undefined]] })).toThrow(
      /animalId/,
    );
  });

  test('null, false e 0 continuam válidos', () => {
    expect(
      montarRestricoes({
        uid: 'u1',
        filtros: [
          ['a', '==', null],
          ['b', '==', false],
          ['c', '==', 0],
        ],
      }),
    ).toHaveLength(4);
  });
});
