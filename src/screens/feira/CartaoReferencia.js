import { StyleSheet, Text, View } from 'react-native';

import BadgeStatus from '../../components/BadgeStatus';
import Botao from '../../components/Botao';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import GraficoBarras from '../../components/GraficoBarras';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { formatarMoeda } from '../../utils/moeda';
import { textoVariacao } from '../../utils/precos';
import {
  MARGEM_TETO_PERCENTUAL,
  situacaoTeto,
  textoSituacao,
  textoTeto,
} from '../../utils/referenciaPreco';

// Teto e gráfico da pesquisa de preços para o anúncio. Some quando o título não casa com produto.
export default function CartaoReferencia({ referencia, precoAnuncio, aoAbrir }) {
  const { produto, resumo, tetoCentavos, dadosGrafico, carregando, erro } = referencia;
  if (!produto) return null;

  const semTeto = tetoCentavos === null;
  const situacao = semTeto
    ? null
    : situacaoTeto(precoAnuncio, {
        tetoCentavos,
        unidadeItem: produto.unidade,
        mesmaCategoria: produto.mesmaCategoria,
      });
  const selo = situacao ? textoSituacao(situacao) : null;

  return (
    <CartaoVidro estilo={styles.cartao}>
      <Eyebrow>{`Preço de referência · ${produto.rotuloPesquisa}`}</Eyebrow>
      <Text style={styles.produto}>{produto.rotulo}</Text>

      {carregando ? (
        <Text style={tipografia.apoio}>Carregando…</Text>
      ) : erro ? (
        <Text style={tipografia.apoio}>{erro}</Text>
      ) : semTeto ? (
        <Text style={tipografia.apoio}>Sem preço na pesquisa ainda</Text>
      ) : (
        <View style={styles.conteudo}>
          <Text style={styles.teto}>{`Teto: ${textoTeto(tetoCentavos, produto.unidade)}`}</Text>
          <Text style={tipografia.apoio}>
            {`Média da pesquisa ${formatarMoeda(resumo.mediaCentavos)} + ${MARGEM_TETO_PERCENTUAL}%`}
          </Text>
          {selo ? (
            <BadgeStatus texto={selo} cor={situacao.tipo === 'acima' ? cores.vermelho : cores.verde} />
          ) : null}
          {situacao.tipo === 'outra-categoria' ? (
            <Text style={tipografia.apoio}>
              {`Achado na pesquisa de ${produto.rotuloPesquisa}: confira se é o mesmo produto.`}
            </Text>
          ) : null}
          {situacao.tipo === 'unidade-diferente' ? (
            <Text style={tipografia.apoio}>O anúncio usa outra unidade.</Text>
          ) : null}
          <Text style={styles.variacao}>{textoVariacao(resumo.variacao)}</Text>
          {dadosGrafico.length > 0 ? (
            <GraficoBarras dados={dadosGrafico} unidade={`R$ / ${produto.unidade}`} />
          ) : null}
        </View>
      )}

      <Botao titulo="Ver pesquisa" variante="secundario" aoPressionar={aoAbrir} estilo={styles.botao} />
    </CartaoVidro>
  );
}

const styles = StyleSheet.create({
  cartao: {
    marginTop: espaco.md,
  },
  produto: {
    ...tipografia.corpo,
    fontFamily: fonte.semibold,
    marginTop: espaco.xs,
  },
  conteudo: {
    marginTop: espaco.sm,
    gap: espaco.sm,
  },
  teto: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
    color: cores.verde,
  },
  variacao: {
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  botao: {
    marginTop: espaco.md,
  },
});
