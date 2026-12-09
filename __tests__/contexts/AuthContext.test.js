import { createUserWithEmailAndPassword, onAuthStateChanged } from 'firebase/auth';
import { act } from 'react';
import { createRoot } from 'test-renderer';

import { auth } from '../../src/config/firebase';
import {
  AuthProvider,
  ESPERA_MAXIMA_PERFIL_MS,
  INTERVALO_NOVA_TENTATIVA_MS,
  useAuth,
} from '../../src/contexts/AuthContext';
import { garantirPerfil, salvarPerfil } from '../../src/services/usuarios';

// Firebase e Firestore são trocados por dublês: o teste exercita só a lógica do contexto.
jest.mock('../../src/config/firebase', () => ({
  auth: { currentUser: null, languageCode: null },
  db: {},
}));
jest.mock('firebase/auth', () => ({
  onAuthStateChanged: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  signOut: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
}));
jest.mock('../../src/services/usuarios', () => ({
  garantirPerfil: jest.fn(),
  salvarPerfil: jest.fn(),
}));

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const USER = { uid: 'u1', email: 'maria@exemplo.com' };
const PERFIL = {
  uid: 'u1',
  nome: 'Maria',
  propriedade: 'Sítio Boa Vista',
  municipio: 'Ouricuri',
  whatsapp: '5587999991234',
};
const DADOS_CADASTRO = {
  nome: 'Maria',
  propriedade: 'Sítio Boa Vista',
  municipio: 'Ouricuri',
  whatsapp: '(87) 99999-1234',
};
const erroFirebase = (code) => Object.assign(new Error(code), { code });

let ctx;
let emitirAuth;
let raiz;

function Sonda() {
  // eslint-disable-next-line react-hooks/globals -- sonda de teste: captura o retorno do hook
  ctx = useAuth();
  return null;
}

async function montar() {
  raiz = createRoot();
  await act(async () => {
    raiz.render(
      <AuthProvider>
        <Sonda />
      </AuthProvider>,
    );
  });
}

async function eventoAuth(user) {
  auth.currentUser = user;
  await act(async () => {
    await emitirAuth(user);
  });
}

const avancar = (ms) => act(() => jest.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  auth.currentUser = null;
  onAuthStateChanged.mockImplementation((_auth, callback) => {
    emitirAuth = callback;
    return jest.fn();
  });
});

afterEach(async () => {
  await act(async () => raiz.unmount());
  jest.useRealTimers();
  console.warn.mockRestore();
});

describe('AuthContext: perfil que não carregou', () => {
  test('abre offline: entra sem perfil e recupera sozinho na mesma sessão', async () => {
    garantirPerfil.mockRejectedValueOnce(erroFirebase('unavailable')).mockResolvedValue(PERFIL);
    await montar();
    await eventoAuth(USER);

    expect(ctx.carregando).toBe(false);
    expect(ctx.user).toBe(USER);
    expect(ctx.perfil).toBeNull();

    await avancar(INTERVALO_NOVA_TENTATIVA_MS);

    expect(ctx.perfil).toEqual(PERFIL);
    expect(garantirPerfil).toHaveBeenCalledTimes(2);
    expect(garantirPerfil).toHaveBeenLastCalledWith(USER, undefined);
  });

  test('sem perfil carregado, atualizarPerfil recusa e não grava nada', async () => {
    garantirPerfil.mockRejectedValue(erroFirebase('unavailable'));
    await montar();
    await eventoAuth(USER);

    await expect(ctx.atualizarPerfil({ nome: 'Maria' })).rejects.toMatchObject({
      code: 'perfil/nao-carregado',
    });
    expect(salvarPerfil).not.toHaveBeenCalled();
  });

  test('recarregarPerfil busca na hora (botão "Tentar de novo")', async () => {
    garantirPerfil.mockRejectedValueOnce(erroFirebase('unavailable')).mockResolvedValue(PERFIL);
    await montar();
    await eventoAuth(USER);
    expect(ctx.perfil).toBeNull();

    await act(async () => {
      await ctx.recarregarPerfil();
    });

    expect(ctx.perfil).toEqual(PERFIL);
  });

  test('rede lenta: o Splash espera no máximo o limite e o perfil chega depois, sem leituras repetidas', async () => {
    let entregar;
    garantirPerfil.mockReturnValue(
      new Promise((resolver) => {
        entregar = resolver;
      }),
    );
    await montar();
    auth.currentUser = USER;
    act(() => {
      emitirAuth(USER);
    });

    await avancar(ESPERA_MAXIMA_PERFIL_MS);
    expect(ctx.carregando).toBe(false);
    expect(ctx.user).toBe(USER);
    expect(ctx.perfil).toBeNull();

    // A nova tentativa reaproveita a leitura que ainda está em andamento.
    await avancar(INTERVALO_NOVA_TENTATIVA_MS);
    expect(garantirPerfil).toHaveBeenCalledTimes(1);

    await act(async () => {
      entregar(PERFIL);
    });
    expect(ctx.perfil).toEqual(PERFIL);
  });
});

describe('AuthContext: perfil carregado', () => {
  test('login normal: o perfil já está pronto quando o Splash sai', async () => {
    garantirPerfil.mockResolvedValue(PERFIL);
    await montar();
    expect(ctx.carregando).toBe(true);

    await eventoAuth(USER);

    expect(ctx.carregando).toBe(false);
    expect(ctx.perfil).toEqual(PERFIL);
  });

  test('atualizarPerfil grava só o enviado e atualiza o contexto', async () => {
    garantirPerfil.mockResolvedValue(PERFIL);
    salvarPerfil.mockResolvedValue();
    await montar();
    await eventoAuth(USER);

    await act(async () => {
      await ctx.atualizarPerfil({ municipio: ' Exu ' });
    });

    expect(salvarPerfil).toHaveBeenCalledWith('u1', { municipio: ' Exu ' });
    expect(ctx.perfil).toEqual({ ...PERFIL, municipio: 'Exu' });
  });

  test('logout limpa usuário e perfil', async () => {
    garantirPerfil.mockResolvedValue(PERFIL);
    await montar();
    await eventoAuth(USER);

    await eventoAuth(null);

    expect(ctx.user).toBeNull();
    expect(ctx.perfil).toBeNull();
  });
});

describe('AuthContext: cadastro', () => {
  // O Firebase avisa o listener durante o createUser, como no app de verdade.
  function criarContaAvisandoListener(novo) {
    createUserWithEmailAndPassword.mockImplementation(async () => {
      auth.currentUser = novo;
      emitirAuth(novo);
      return { user: novo };
    });
  }

  test('o listener espera o perfil do cadastro em vez de criar um perfil padrão', async () => {
    criarContaAvisandoListener(USER);
    garantirPerfil.mockResolvedValue(PERFIL);
    await montar();
    await eventoAuth(null);

    await act(async () => {
      await ctx.cadastrar({ ...DADOS_CADASTRO, email: USER.email, senha: 'segredo' });
    });

    expect(garantirPerfil).toHaveBeenCalledTimes(1);
    expect(garantirPerfil).toHaveBeenCalledWith(USER, DADOS_CADASTRO);
    expect(ctx.user).toBe(USER);
    expect(ctx.perfil).toEqual(PERFIL);
  });

  test('cadastro lento: se a conta mudou durante a escrita, o perfil dela não é publicado', async () => {
    criarContaAvisandoListener(USER);
    let terminarEscrita;
    garantirPerfil.mockReturnValue(
      new Promise((resolver) => {
        terminarEscrita = () => resolver(PERFIL);
      }),
    );
    await montar();
    await eventoAuth(null);

    let cadastro;
    await act(async () => {
      cadastro = ctx.cadastrar({ ...DADOS_CADASTRO, email: USER.email, senha: 'segredo' });
    });
    // Logout (e outra conta entrando) enquanto a escrita do perfil ainda não terminou.
    auth.currentUser = { uid: 'u2', email: 'outra@exemplo.com' };
    await act(async () => {
      terminarEscrita();
      await cadastro;
    });

    expect(ctx.perfil).toBeNull();
  });

  test('conta criada mas perfil não gravado: erro marcado e nova tentativa com os dados digitados', async () => {
    criarContaAvisandoListener(USER);
    garantirPerfil
      .mockRejectedValueOnce(erroFirebase('permission-denied'))
      .mockResolvedValue(PERFIL);
    await montar();
    await eventoAuth(null);

    let erro;
    await act(async () => {
      erro = await ctx
        .cadastrar({ ...DADOS_CADASTRO, email: USER.email, senha: 'segredo' })
        .catch((e) => e);
    });

    expect(erro).toMatchObject({ code: 'permission-denied', contaCriada: true });
    expect(ctx.user).toBe(USER);
    expect(ctx.perfil).toBeNull();
    expect(garantirPerfil).toHaveBeenCalledTimes(1);

    await avancar(INTERVALO_NOVA_TENTATIVA_MS);

    expect(garantirPerfil).toHaveBeenCalledTimes(2);
    expect(garantirPerfil).toHaveBeenLastCalledWith(USER, DADOS_CADASTRO);
    expect(ctx.perfil).toEqual(PERFIL);
  });

  test('falha ao criar a conta não marca contaCriada', async () => {
    createUserWithEmailAndPassword.mockRejectedValue(erroFirebase('auth/email-already-in-use'));
    await montar();
    await eventoAuth(null);

    let erro;
    await act(async () => {
      erro = await ctx
        .cadastrar({ ...DADOS_CADASTRO, email: USER.email, senha: 'segredo' })
        .catch((e) => e);
    });

    expect(erro.code).toBe('auth/email-already-in-use');
    expect(erro.contaCriada).toBeUndefined();
    expect(garantirPerfil).not.toHaveBeenCalled();
  });
});
