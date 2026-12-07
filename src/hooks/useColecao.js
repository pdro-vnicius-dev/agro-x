import { collection, doc, limit, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';

import { auth, db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { montarRestricoes, validarOpcoes } from '../utils/consultas';
import { mensagemErro } from '../utils/errosFirebase';

// Listas e documentos em tempo real (spec §8.1–§8.4), presos ao usuário logado: sem usuário (ou
// com `ativo: false`) não há listener, e ao sair da conta o listener é cancelado.
// Cada item vem como { ...dados, id, pendente }; `pendente` = escrita local ainda não confirmada
// pelo servidor (mostra "⏳ sincronizando").

const FUNCOES = { where, orderBy, limit };
const SEM_ITENS = [];
const VAZIO = { chave: null, itens: SEM_ITENS, dado: null, erro: null };

function paraItem(snap) {
  return { ...snap.data(), id: snap.id, pendente: snap.metadata.hasPendingWrites };
}

// Depois do signOut os listeners ainda abertos recebem "permissão negada": não é erro do usuário.
function mensagemDoListener(e) {
  return auth.currentUser ? mensagemErro(e) : null;
}

// O resultado guarda a chave da consulta que o gerou: enquanto a consulta atual não respondeu,
// a tela vê "carregando" em vez de dados de outra consulta (ex.: de outro usuário).
function lerResultado(resultado, chave) {
  const atual = chave !== null && resultado.chave === chave;
  return { atual, carregando: chave !== null && !atual };
}

// opcoes: filtros = [[campo, operador, valor]] (valores simples: texto, número, booleano);
// ordenarPor = [campo, 'asc'|'desc'] só com publica: true; limite = número; ativo = assinar ou não.
export default function useColecao(
  colecao,
  { filtros = [], publica = false, ordenarPor = null, limite = null, ativo = true } = {},
) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  // Opções inválidas são erro de programação: falham sempre, não só quando há usuário e `ativo`.
  validarOpcoes({ filtros, publica, ordenarPor });
  // A consulta descrita como texto: `filtros` chega como array novo a cada render, mas a chave só
  // muda quando a consulta muda de fato — e é ela que reassina o listener.
  const chave =
    uid && ativo
      ? JSON.stringify([colecao, uid, montarRestricoes({ uid, filtros, publica, ordenarPor, limite })])
      : null;
  const [resultado, setResultado] = useState(VAZIO);

  useEffect(() => {
    if (!chave) return undefined;
    const [nome, , restricoes] = JSON.parse(chave);
    const consulta = query(
      collection(db, nome),
      ...restricoes.map(([tipo, ...args]) => FUNCOES[tipo](...args)),
    );
    return onSnapshot(
      consulta,
      { includeMetadataChanges: true },
      (snap) => setResultado({ ...VAZIO, chave, itens: snap.docs.map(paraItem) }),
      (e) => {
        const erro = mensagemDoListener(e);
        if (erro) setResultado({ ...VAZIO, chave, erro });
      },
    );
  }, [chave]);

  const { atual, carregando } = lerResultado(resultado, chave);
  return {
    itens: atual ? resultado.itens : SEM_ITENS,
    carregando,
    erro: atual ? resultado.erro : null,
  };
}

// Um documento em tempo real: dado = { ...dados, id, pendente } ou null (não existe / ativo false).
// Use `ativo` para não ler documento que pode não existir (as regras recusam com permissão negada).
export function useDocumento(colecao, id, { ativo = true } = {}) {
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const chave = uid && id && ativo ? JSON.stringify([colecao, id, uid]) : null;
  const [resultado, setResultado] = useState(VAZIO);

  useEffect(() => {
    if (!chave) return undefined;
    const [nome, idDoc] = JSON.parse(chave);
    return onSnapshot(
      doc(db, nome, idDoc),
      { includeMetadataChanges: true },
      (snap) => setResultado({ ...VAZIO, chave, dado: snap.exists() ? paraItem(snap) : null }),
      (e) => {
        const erro = mensagemDoListener(e);
        if (erro) setResultado({ ...VAZIO, chave, erro });
      },
    );
  }, [chave]);

  const { atual, carregando } = lerResultado(resultado, chave);
  return {
    dado: atual ? resultado.dado : null,
    carregando,
    erro: atual ? resultado.erro : null,
  };
}
