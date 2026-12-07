import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '../config/firebase';
import { perfilPadrao, prepararPerfil } from '../utils/perfil';

// Perfil do produtor em usuarios/{uid} (spec §7):
// { uid, nome, propriedade, municipio, whatsapp, criadoEm, atualizadoEm }.

const refPerfil = (uid) => doc(db, 'usuarios', uid);

// Lê o perfil; se ainda não existe, cria com `dadosIniciais` (cadastro) ou com o padrão
// (nome = parte do e-mail antes do @). Devolve o perfil já com uid.
export async function garantirPerfil(user, dadosIniciais) {
  const ref = refPerfil(user.uid);
  const existente = await getDoc(ref);
  if (existente.exists()) {
    return { ...perfilPadrao(''), ...existente.data(), uid: user.uid };
  }

  const padrao = perfilPadrao(user.email);
  const iniciais = prepararPerfil(dadosIniciais);
  const perfil = { ...padrao, ...iniciais, nome: iniciais.nome || padrao.nome, uid: user.uid };
  await setDoc(ref, { ...perfil, criadoEm: serverTimestamp(), atualizadoEm: serverTimestamp() });
  return perfil;
}

// Atualiza só os campos enviados (merge); uid nunca muda.
export async function salvarPerfil(uid, dados) {
  await setDoc(
    refPerfil(uid),
    { ...prepararPerfil(dados), uid, atualizadoEm: serverTimestamp() },
    { merge: true },
  );
}
