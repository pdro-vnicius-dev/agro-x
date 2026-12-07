// Descreve a consulta do useColecao como dados puros: [tipo, ...argumentos], com tipo
// 'where' | 'orderBy' | 'limit'. O hook troca cada item pela função do Firestore de mesmo nome.
// Sem Firebase aqui: dá para testar e serve de chave estável (JSON) para reassinar o listener.
//
// Regras (spec §8.1 e §8.2):
// - consulta privada sempre tem where('uid','==',uid) — sem uid, nem monta;
// - ordenarPor só em consulta pública: orderBy junto do filtro de uid exigiria índice composto.
// - nenhum valor de filtro pode ser undefined (JSON.stringify o viraria null).

// Confere as opções que não dependem de usuário. O hook chama antes de decidir se assina, para o
// erro de programação aparecer mesmo sem usuário ou com `ativo: false`.
export function validarOpcoes({ filtros = [], publica = false, ordenarPor = null }) {
  if (ordenarPor && !publica) {
    throw new Error(
      'useColecao: ordenarPor só é aceito com publica: true (com o filtro de uid exigiria índice composto). Ordene no app.',
    );
  }
  for (const [campo, , valor] of filtros) {
    if (valor === undefined) {
      throw new Error(
        `useColecao: o filtro "${campo}" está com valor undefined (JSON.stringify o transformaria em null e a consulta voltaria vazia).`,
      );
    }
  }
}

export function montarRestricoes({
  uid,
  filtros = [],
  publica = false,
  ordenarPor = null,
  limite = null,
}) {
  validarOpcoes({ filtros, publica, ordenarPor });
  if (!publica && !uid) {
    throw new Error('useColecao: consulta privada sem uid — ela seria recusada pelas regras.');
  }

  const restricoes = [];
  if (!publica) restricoes.push(['where', 'uid', '==', uid]);
  for (const [campo, operador, valor] of filtros) {
    restricoes.push(['where', campo, operador, valor]);
  }
  if (ordenarPor) restricoes.push(['orderBy', ordenarPor[0], ordenarPor[1] ?? 'asc']);
  if (limite) restricoes.push(['limit', limite]);
  return restricoes;
}
