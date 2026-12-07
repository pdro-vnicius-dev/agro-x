import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';

import { db } from '../config/firebase';
import { semChavesReservadas } from '../utils/dadosFirestore';

// CRUD genérico de todas as coleções (spec §7 e §8). Todo documento leva `uid`, `criadoEm` e
// `atualizadoEm`; o `uid` só é gravado na criação e nunca muda: `salvar` e `salvarComId` descartam de `dados`
// as chaves reservadas (id, pendente, uid, criadoEm, atualizadoEm), então um item da lista
// pode ser salvo de volta sem risco.

// Cria (sem `id`) ou atualiza (com `id`) e devolve na hora, sem esperar o servidor (spec §8.4):
// o id nasce no aparelho, então funciona offline e a foto pode usar o mesmo id em seguida.
// Quem chama trata o erro e navega sem aguardar:
//   const { id, promessa } = salvar('animais', dados, uid);
//   promessa.catch((e) => Alert.alert('Erro', mensagemErro(e)));
export function salvar(colecao, dados, uid, id) {
  if (id) {
    const promessa = updateDoc(doc(db, colecao, id), {
      ...semChavesReservadas(dados),
      atualizadoEm: serverTimestamp(),
    });
    return { id, promessa };
  }

  const ref = doc(collection(db, colecao));
  const promessa = setDoc(ref, {
    ...semChavesReservadas(dados),
    uid,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });
  return { id: ref.id, promessa };
}

// Grava com id escolhido por quem chama (ex.: fotosAnimais/{animalId}).
export function salvarComId(colecao, id, dados, uid) {
  return setDoc(doc(db, colecao, id), {
    ...semChavesReservadas(dados),
    uid,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });
}

export function excluir(colecao, id) {
  return deleteDoc(doc(db, colecao, id));
}

// Apaga o documento, os filhos dele e documentos extras num único writeBatch (spec §8.5).
// filhos: [{ colecao, campo }] — busca where(campo == id) E where(uid == uid) (as regras recusam
// consulta sem o filtro de dono). docsExtras: caminhos 'colecao/id' de documentos que talvez
// existam (ex.: a foto, só incluída quando `temFoto`). Desde a R12 as regras aceitam apagar
// documento inexistente (resource == null) para quem está logado, então um extra ausente não
// derruba mais o lote.
export async function excluirEmCascata(colecao, id, uid, filhos = [], docsExtras = []) {
  const resultados = await Promise.all(
    filhos.map((filho) =>
      getDocs(
        query(collection(db, filho.colecao), where(filho.campo, '==', id), where('uid', '==', uid)),
      ),
    ),
  );

  const lote = writeBatch(db);
  for (const resultado of resultados) {
    resultado.forEach((filho) => lote.delete(filho.ref));
  }
  for (const caminho of docsExtras) {
    lote.delete(doc(db, caminho));
  }
  lote.delete(doc(db, colecao, id));
  await lote.commit();
}

// Leitura única: { id, ...dados } ou null se não existe.
export async function buscarDoc(colecao, id) {
  const snap = await getDoc(doc(db, colecao, id));
  return snap.exists() ? { ...snap.data(), id: snap.id } : null;
}
