import { semChavesReservadas } from '../../src/utils/dadosFirestore';

describe('semChavesReservadas', () => {
  test('remove id, pendente, uid, criadoEm e atualizadoEm e mantém o resto', () => {
    const item = {
      id: 'm1',
      pendente: true,
      uid: 'outro',
      criadoEm: 'x',
      atualizadoEm: 'y',
      animalId: 'a1',
      produto: 'Raiva',
      proximaData: null,
      pesoKg: 0,
    };
    expect(semChavesReservadas(item)).toEqual({
      animalId: 'a1',
      produto: 'Raiva',
      proximaData: null,
      pesoKg: 0,
    });
  });

  test('não altera o objeto recebido', () => {
    const item = { id: 'a', uid: 'u', nome: 'n' };
    semChavesReservadas(item);
    expect(item).toEqual({ id: 'a', uid: 'u', nome: 'n' });
  });
});
