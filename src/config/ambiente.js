// Configuração do Firebase vinda do ambiente (.env local / variáveis do EAS).
// Módulo puro: só lê e confere, nunca lança — pode ser importado mesmo com o .env vazio.

// O Expo só injeta EXPO_PUBLIC_* com acesso estático (process.env.NOME), por isso cada chave é escrita por extenso.
export const configFirebase = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const VARIAVEIS = {
  apiKey: 'EXPO_PUBLIC_FIREBASE_API_KEY',
  authDomain: 'EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN',
  projectId: 'EXPO_PUBLIC_FIREBASE_PROJECT_ID',
  storageBucket: 'EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'EXPO_PUBLIC_FIREBASE_APP_ID',
};

// Nome da primeira variável vazia/ausente em `config`, ou null se todas estiverem preenchidas.
export function primeiraAusente(config) {
  for (const [chave, nome] of Object.entries(VARIAVEIS)) {
    if (!config[chave]) return nome;
  }
  return null;
}

export function variavelAusente() {
  return primeiraAusente(configFirebase);
}

export function mensagemAusente(nome) {
  return `Configuração do Firebase ausente: ${nome}`;
}
