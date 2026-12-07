const VARIAVEIS = [
  'EXPO_PUBLIC_FIREBASE_API_KEY',
  'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  'EXPO_PUBLIC_FIREBASE_APP_ID',
];

const CONFIG_COMPLETA = {
  apiKey: 'chave',
  authDomain: 'agro-x.firebaseapp.com',
  projectId: 'agro-x',
  storageBucket: 'agro-x.appspot.com',
  messagingSenderId: '123',
  appId: '1:123:web:abc',
};

const originais = {};

beforeEach(() => {
  for (const nome of VARIAVEIS) {
    originais[nome] = process.env[nome];
    process.env[nome] = `valor-${nome}`;
  }
});

afterEach(() => {
  for (const nome of VARIAVEIS) {
    if (originais[nome] === undefined) delete process.env[nome];
    else process.env[nome] = originais[nome];
  }
});

// O módulo lê process.env ao ser carregado: carregar de novo depois de mexer no ambiente.
function carregarAmbiente() {
  let modulo;
  jest.isolateModules(() => {
    modulo = require('../../src/config/ambiente');
  });
  return modulo;
}

describe('ambiente', () => {
  test('variavelAusente devolve null com as 6 variáveis preenchidas', () => {
    expect(carregarAmbiente().variavelAusente()).toBeNull();
  });

  test.each(VARIAVEIS)('variavelAusente devolve %s quando ela está vazia', (nome) => {
    process.env[nome] = '';
    expect(carregarAmbiente().variavelAusente()).toBe(nome);
  });

  test('configFirebase lê os valores do ambiente', () => {
    expect(carregarAmbiente().configFirebase.projectId).toBe('valor-EXPO_PUBLIC_FIREBASE_PROJECT_ID');
  });

  test('primeiraAusente: null com tudo preenchido, nome da primeira vazia/ausente', () => {
    const { primeiraAusente } = carregarAmbiente();
    expect(primeiraAusente(CONFIG_COMPLETA)).toBeNull();
    expect(primeiraAusente({ ...CONFIG_COMPLETA, storageBucket: '' })).toBe('EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET');
    expect(primeiraAusente({ ...CONFIG_COMPLETA, apiKey: undefined, appId: '' })).toBe(
      'EXPO_PUBLIC_FIREBASE_API_KEY'
    );
  });

  test('mensagemAusente usa o texto exigido pelo brief', () => {
    expect(carregarAmbiente().mensagemAusente('EXPO_PUBLIC_FIREBASE_APP_ID')).toBe(
      'Configuração do Firebase ausente: EXPO_PUBLIC_FIREBASE_APP_ID'
    );
  });
});
