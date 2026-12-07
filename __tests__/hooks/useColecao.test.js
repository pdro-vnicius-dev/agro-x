import { onSnapshot } from 'firebase/firestore';
import { act } from 'react';
import { createRoot } from 'test-renderer';

import { auth } from '../../src/config/firebase';
import { useAuth } from '../../src/contexts/AuthContext';
import useColecao, { useDocumento } from '../../src/hooks/useColecao';

// Firestore e Auth são trocados por dublês: o teste exercita só o ciclo de vida dos listeners.
jest.mock('../../src/config/firebase', () => ({ auth: { currentUser: null }, db: {} }));
jest.mock('../../src/contexts/AuthContext', () => ({ useAuth: jest.fn() }));
jest.mock('firebase/firestore', () => ({
  collection: (_db, nome) => ({ colecao: nome }),
  doc: (_db, nome, id) => ({ caminho: `${nome}/${id}` }),
  query: (alvo, ...restricoes) => ({ ...alvo, restricoes }),
  where: (...args) => ['where', ...args],
  orderBy: (...args) => ['orderBy', ...args],
  limit: (...args) => ['limit', ...args],
  onSnapshot: jest.fn(),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const USER = { uid: 'u1' };
const erroFirebase = (code) => Object.assign(new Error(code), { code });

// Cada onSnapshot vira uma "assinatura" que o teste controla.
let assinaturas;
let resultado;
let raiz;

function docFalso(id, dados, pendente = false) {
  return { id, data: () => dados, exists: () => true, metadata: { hasPendingWrites: pendente } };
}

function SondaColecao({ colecao, opcoes }) {
  // eslint-disable-next-line react-hooks/globals -- sonda de teste: captura o retorno do hook
  resultado = useColecao(colecao, opcoes);
  return null;
}

function SondaDocumento({ colecao, id, opcoes }) {
  // eslint-disable-next-line react-hooks/globals -- sonda de teste: captura o retorno do hook
  resultado = useDocumento(colecao, id, opcoes);
  return null;
}

async function renderizar(elemento) {
  await act(async () => {
    raiz.render(elemento);
  });
}

const ultima = () => assinaturas[assinaturas.length - 1];

beforeEach(() => {
  assinaturas = [];
  raiz = createRoot();
  auth.currentUser = USER;
  useAuth.mockReturnValue({ user: USER });
  onSnapshot.mockImplementation((alvo, opcoes, proximo, erro) => {
    const assinatura = { alvo, opcoes, proximo, erro, cancelar: jest.fn() };
    assinaturas.push(assinatura);
    return assinatura.cancelar;
  });
});

afterEach(async () => {
  await act(async () => raiz.unmount());
});

describe('useColecao', () => {
  test('assina com o filtro de uid e metadados, e entrega itens com id e pendente', async () => {
    await renderizar(<SondaColecao colecao="animais" />);

    expect(assinaturas).toHaveLength(1);
    expect(ultima().alvo).toEqual({
      colecao: 'animais',
      restricoes: [['where', 'uid', '==', 'u1']],
    });
    expect(ultima().opcoes).toEqual({ includeMetadataChanges: true });
    expect(resultado).toEqual({ itens: [], carregando: true, erro: null });

    await act(async () => {
      ultima().proximo({ docs: [docFalso('a1', { brinco: '012' }, true)] });
    });

    expect(resultado).toEqual({
      itens: [{ id: 'a1', brinco: '012', pendente: true }],
      carregando: false,
      erro: null,
    });
  });

  test('sem usuário ou com ativo false não assina nada', async () => {
    useAuth.mockReturnValue({ user: null });
    await renderizar(<SondaColecao colecao="animais" />);
    expect(assinaturas).toHaveLength(0);
    expect(resultado).toEqual({ itens: [], carregando: false, erro: null });

    useAuth.mockReturnValue({ user: USER });
    await renderizar(<SondaColecao colecao="animais" opcoes={{ ativo: false }} />);
    expect(assinaturas).toHaveLength(0);
  });

  test('filtros iguais em array novo não reassinam; filtro diferente reassina', async () => {
    await renderizar(<SondaColecao colecao="manejos" opcoes={{ filtros: [['animalId', '==', 'a1']] }} />);
    await renderizar(<SondaColecao colecao="manejos" opcoes={{ filtros: [['animalId', '==', 'a1']] }} />);
    expect(assinaturas).toHaveLength(1);

    await renderizar(<SondaColecao colecao="manejos" opcoes={{ filtros: [['animalId', '==', 'a2']] }} />);
    expect(assinaturas).toHaveLength(2);
    expect(assinaturas[0].cancelar).toHaveBeenCalled();
  });

  test('ao sair da conta cancela o listener e esvazia a lista', async () => {
    await renderizar(<SondaColecao colecao="animais" />);
    await act(async () => {
      ultima().proximo({ docs: [docFalso('a1', { brinco: '012' })] });
    });

    useAuth.mockReturnValue({ user: null });
    await renderizar(<SondaColecao colecao="animais" />);

    expect(assinaturas[0].cancelar).toHaveBeenCalled();
    expect(resultado).toEqual({ itens: [], carregando: false, erro: null });
  });

  test('erro de permissão depois do signOut é ignorado; com usuário vira mensagem', async () => {
    await renderizar(<SondaColecao colecao="animais" />);

    auth.currentUser = null;
    await act(async () => {
      ultima().erro(erroFirebase('permission-denied'));
    });
    expect(resultado.erro).toBeNull();

    auth.currentUser = USER;
    await act(async () => {
      ultima().erro(erroFirebase('permission-denied'));
    });
    expect(resultado).toEqual({
      itens: [],
      carregando: false,
      erro: 'Você não tem permissão para isso.',
    });
  });

  test('ordenarPor sem publica lança erro', async () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    await expect(
      renderizar(<SondaColecao colecao="animais" opcoes={{ ordenarPor: ['brinco', 'asc'] }} />),
    ).rejects.toThrow(/publica/);
    console.error.mockRestore();
  });
});

describe('useDocumento', () => {
  test('entrega o documento e null quando ele deixa de existir', async () => {
    await renderizar(<SondaDocumento colecao="animais" id="a1" />);
    expect(ultima().alvo).toEqual({ caminho: 'animais/a1' });
    expect(ultima().opcoes).toEqual({ includeMetadataChanges: true });

    await act(async () => {
      ultima().proximo(docFalso('a1', { brinco: '012', uid: 'u1' }));
    });
    expect(resultado).toEqual({
      dado: { id: 'a1', brinco: '012', uid: 'u1', pendente: false },
      carregando: false,
      erro: null,
    });

    await act(async () => {
      ultima().proximo({ id: 'a1', exists: () => false, metadata: { hasPendingWrites: false } });
    });
    expect(resultado.dado).toBeNull();
  });

  test('ativo false não lê (foto de animal sem foto) e assina quando passa a true', async () => {
    await renderizar(<SondaDocumento colecao="fotosAnimais" id="a1" opcoes={{ ativo: false }} />);
    expect(assinaturas).toHaveLength(0);
    expect(resultado).toEqual({ dado: null, carregando: false, erro: null });

    await renderizar(<SondaDocumento colecao="fotosAnimais" id="a1" opcoes={{ ativo: true }} />);
    expect(assinaturas).toHaveLength(1);
    expect(ultima().alvo).toEqual({ caminho: 'fotosAnimais/a1' });
    expect(resultado.carregando).toBe(true);
  });
});

describe('useColecao: opções inválidas', () => {
  // Sonda que deixa o erro de render escapar para o teste.
  async function renderizarComErro(elemento) {
    const erros = jest.spyOn(console, 'error').mockImplementation(() => {});
    try {
      await expect(renderizar(elemento)).rejects.toThrow();
    } finally {
      erros.mockRestore();
    }
  }

  test('ordenarPor sem publica lança mesmo sem usuário', async () => {
    useAuth.mockReturnValue({ user: null });
    await renderizarComErro(
      <SondaColecao colecao="animais" opcoes={{ ordenarPor: ['brinco', 'asc'] }} />,
    );
  });

  test('ordenarPor sem publica lança mesmo com ativo false', async () => {
    await renderizarComErro(
      <SondaColecao colecao="animais" opcoes={{ ordenarPor: ['brinco', 'asc'], ativo: false }} />,
    );
  });

  test('filtro com valor undefined lança mesmo com ativo false', async () => {
    await renderizarComErro(
      <SondaColecao
        colecao="manejos"
        opcoes={{ filtros: [['animalId', '==', undefined]], ativo: false }}
      />,
    );
  });
});
