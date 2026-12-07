import { setDoc, updateDoc } from 'firebase/firestore';

import { salvar, salvarComId } from '../../src/services/firestore';

jest.mock('../../src/config/firebase', () => ({ db: {} }));
jest.mock('firebase/firestore', () => ({
  collection: (_db, nome) => ({ colecao: nome }),
  doc: (alvo, nome, id) => ({ id: id ?? 'novo', caminho: nome ?? alvo.colecao }),
  serverTimestamp: () => 'AGORA',
  setDoc: jest.fn(() => Promise.resolve()),
  updateDoc: jest.fn(() => Promise.resolve()),
  deleteDoc: jest.fn(),
  getDoc: jest.fn(),
  getDocs: jest.fn(),
  query: jest.fn(),
  where: jest.fn(),
  writeBatch: jest.fn(),
}));

const item = { id: 'x', pendente: true, uid: 'invasor', criadoEm: 'velho', atualizadoEm: 'velho', produto: 'Raiva' };

describe('gravações genéricas', () => {
  beforeEach(() => jest.clearAllMocks());

  test('criar descarta chaves reservadas e põe o uid do dono', () => {
    salvar('manejos', item, 'u1');
    expect(setDoc.mock.calls[0][1]).toEqual({
      produto: 'Raiva',
      uid: 'u1',
      criadoEm: 'AGORA',
      atualizadoEm: 'AGORA',
    });
  });

  test('atualizar nunca escreve uid, id, pendente nem criadoEm', () => {
    salvar('manejos', item, 'u1', 'm1');
    expect(updateDoc.mock.calls[0][1]).toEqual({ produto: 'Raiva', atualizadoEm: 'AGORA' });
  });

  test('salvarComId descarta chaves reservadas e põe o uid do dono', () => {
    salvarComId('fotosAnimais', 'a1', item, 'u1');
    expect(setDoc.mock.calls[0][1]).toEqual({
      produto: 'Raiva',
      uid: 'u1',
      criadoEm: 'AGORA',
      atualizadoEm: 'AGORA',
    });
  });
});
