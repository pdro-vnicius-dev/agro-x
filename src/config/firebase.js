import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import { configFirebase, mensagemAusente, variavelAusente } from './ambiente';

// Falha com mensagem clara em vez de tela branca silenciosa (spec §10).
const ausente = variavelAusente();
if (ausente) {
  throw new Error(mensagemAusente(ausente));
}

// Proteção contra dupla inicialização no hot reload.
const app = getApps().length ? getApp() : initializeApp(configFirebase);

let auth;
try {
  auth = initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
} catch {
  auth = getAuth(app);
}

const db = getFirestore(app);

export { app, auth, db };
