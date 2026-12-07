import { useMemo } from 'react';

import useColecao from './useColecao';
import { encontrarProduto, tetoDaMedia } from '../utils/referenciaPreco';
import { dadosGraficoPreco, itemDe, mediasPorPeriodo, pesquisaDe, resumoItem } from '../utils/precos';

const SEM_PRODUTO = {
  produto: null,
  resumo: null,
  tetoCentavos: null,
  dadosGrafico: [],
  carregando: false,
  erro: null,
};

// Referência da pesquisa de preços para um texto (título do anúncio): o produto que casa (e se ele
// é da categoria pedida), o resumo, o teto (média + margem) e os dados do gráfico. Mesma consulta do
// DetalhePreco, filtrando só por `pesquisa` para o listener não reassinar quando só o item muda.
export default function useReferenciaPreco(texto, categoria = null) {
  const achado = useMemo(() => encontrarProduto(texto, categoria), [texto, categoria]);
  const pesquisa = achado ? pesquisaDe(achado.pesquisa) : null;
  const item = achado ? itemDe(achado.pesquisa, achado.item) : null;
  const { itens, carregando, erro } = useColecao('precos', {
    publica: true,
    filtros: [['pesquisa', '==', achado?.pesquisa ?? null]],
    ativo: Boolean(achado),
  });

  return useMemo(() => {
    if (!achado || !pesquisa || !item) return SEM_PRODUTO;
    const registros = itens.filter((r) => r.item === achado.item);
    const resumo = resumoItem(registros, pesquisa.periodo);
    return {
      produto: {
        pesquisa: achado.pesquisa,
        item: achado.item,
        rotulo: item.rotulo,
        unidade: item.unidade,
        rotuloPesquisa: pesquisa.rotulo,
        periodo: pesquisa.periodo,
        mesmaCategoria: achado.pesquisa === categoria,
      },
      resumo,
      tetoCentavos: tetoDaMedia(resumo.mediaCentavos),
      dadosGrafico: dadosGraficoPreco(mediasPorPeriodo(registros, pesquisa.periodo)),
      carregando,
      erro,
    };
  }, [achado, categoria, pesquisa, item, itens, carregando, erro]);
}
