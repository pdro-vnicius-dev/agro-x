// Chaves que são do serviço, nunca do formulário: `id` e `pendente` só existem nos itens que o
// useColecao devolve; `uid` e as datas de controle quem grava é o firestore.js.
const CHAVES_RESERVADAS = ['id', 'pendente', 'uid', 'criadoEm', 'atualizadoEm'];

// Cópia dos dados sem as chaves reservadas: um item da lista pode ser salvo de volta sem
// sobrescrever o `uid` do dono nem gravar `id`/`pendente` dentro do documento.
export function semChavesReservadas(dados) {
  const limpo = { ...dados };
  for (const chave of CHAVES_RESERVADAS) delete limpo[chave];
  return limpo;
}
