// Descreve a consulta do useColecao como dados puros: [tipo, ...argumentos], com tipo
// 'where' | 'orderBy' | 'limit'. O hook troca cada item pela função do Firestore de mesmo nome.
// Sem Firebase aqui: dá para testar e serve de chave estável (JSON) para reassinar o listener.
//
// Regras (spec §8.1 e §8.2):
// - consulta privada sempre tem where('uid','==',uid) — sem uid, nem monta;
// - ordenarPor só em consulta pública: orderBy junto do filtro de uid exigiria índice composto.
export function montarRestricoes({
  uid,
  filtros = [],
  publica = false,
  ordenarPor = null,
  limite = null,
}) {
  if (ordenarPor && !publica) {
    throw new Error(
      'useColecao: ordenarPor só é aceito com publica: true (com o filtro de uid exigiria índice composto). Ordene no app.',
    );
  }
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
