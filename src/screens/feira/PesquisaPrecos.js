import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import { TAMANHO_BOTAO_FLUTUANTE } from '../../components/BotaoFlutuante';
import CartaoItem from '../../components/CartaoItem';
import Carregando from '../../components/Carregando';
import Eyebrow from '../../components/Eyebrow';
import Seletor from '../../components/Seletor';
import Vazio from '../../components/Vazio';
import { PESQUISAS_PRECO } from '../../constantes';
import useColecao from '../../hooks/useColecao';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { formatarMoeda } from '../../utils/moeda';
import { pesquisaDe, resumoItem, textoVariacao } from '../../utils/precos';

const OPCOES_PESQUISA = PESQUISAS_PRECO.map((p) => ({ valor: p.valor, rotulo: p.rotulo }));

function legenda(pesquisa) {
  const periodo = pesquisa.periodo === 'mensal' ? 'Mensal' : 'Semanal';
  return pesquisa.local ? `${periodo} · ${pesquisa.local}` : periodo;
}

function subtituloItem(resumo, periodo) {
  if (resumo.quantidade === 0) return null;
  const registros = `${resumo.quantidade} ${resumo.quantidade === 1 ? 'registro' : 'registros'}`;
  const inicio = periodo === 'mensal' ? resumo.rotuloPeriodo : `Semana de ${resumo.rotuloPeriodo}`;
  return `${inicio} · ${registros}`;
}

// Pesquisa de preços da Feira (spec §7.1): o pai guarda qual pesquisa está aberta (o "+" precisa
// saber) e só esta lista mantém o listener da pesquisa atual.
export default function PesquisaPrecos({ navigation, pesquisa: valor, aoMudarPesquisa, ativo }) {
  const pesquisa = pesquisaDe(valor);
  const { itens, carregando, erro } = useColecao('precos', {
    publica: true,
    filtros: [['pesquisa', '==', valor]],
    ativo,
  });

  const linhas = useMemo(
    () =>
      pesquisa.itens.map((item) => ({
        item,
        resumo: resumoItem(
          itens.filter((r) => r.item === item.valor),
          pesquisa.periodo,
        ),
      })),
    [itens, pesquisa],
  );

  function lista() {
    if (carregando) return <Carregando />;
    if (erro) return <Vazio icone="cloud-offline-outline" mensagem={erro} />;
    return (
      <FlatList
        data={linhas}
        keyExtractor={({ item }) => item.valor}
        renderItem={({ item: { item, resumo } }) => (
          <CartaoItem
            titulo={item.rotulo}
            subtitulo={subtituloItem(resumo, pesquisa.periodo)}
            direita={
              resumo.mediaCentavos === null ? (
                <Text style={styles.semPreco}>Sem preço ainda</Text>
              ) : (
                <View style={styles.direita}>
                  <Text style={styles.preco} numberOfLines={1}>
                    {`${formatarMoeda(resumo.mediaCentavos)} / ${item.unidade}`}
                  </Text>
                  <Text style={styles.variacao}>{textoVariacao(resumo.variacao)}</Text>
                </View>
              )
            }
            aoPressionar={() =>
              navigation.navigate('DetalhePreco', { pesquisa: valor, item: item.valor })
            }
          />
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      />
    );
  }

  return (
    <View style={styles.raiz}>
      <Seletor opcoes={OPCOES_PESQUISA} valor={valor} aoMudar={aoMudarPesquisa} />
      <View style={styles.titulo}>
        <Eyebrow>{pesquisa.titulo}</Eyebrow>
        <Text style={tipografia.apoio}>{legenda(pesquisa)}</Text>
      </View>
      {lista()}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
  titulo: {
    gap: espaco.xs,
    marginBottom: espaco.md,
  },
  // Espaço no fim para o último item não ficar embaixo do "+".
  lista: {
    flexGrow: 1,
    paddingBottom: TAMANHO_BOTAO_FLUTUANTE + espaco.md,
  },
  direita: {
    alignItems: 'flex-end',
  },
  preco: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
    color: cores.texto,
  },
  variacao: {
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  semPreco: {
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoTerciario,
  },
});
