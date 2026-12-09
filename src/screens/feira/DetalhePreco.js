import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import Botao from '../../components/Botao';
import Carregando from '../../components/Carregando';
import CartaoItem from '../../components/CartaoItem';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import GraficoBarras from '../../components/GraficoBarras';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { useAuth } from '../../contexts/AuthContext';
import useColecao from '../../hooks/useColecao';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { formatarData } from '../../utils/datas';
import { formatarMoeda } from '../../utils/moeda';
import { ordenarPorData } from '../../utils/painel';
import {
  dadosGraficoPreco,
  itemDe,
  mediasPorPeriodo,
  pesquisaDe,
  resumoItem,
  textoVariacao,
} from '../../utils/precos';

// unidade, local, nomePesquisador e criadoEm vêm do autor do registro e as regras não checam o
// tipo: um mapa como { toString: 1 } ou { toMillis: true } derrubaria a tela para todos.
// Só texto entra na tela; o resto vira null (e a unidade volta a ser a do catálogo).
const texto = (valor) => (typeof valor === 'string' ? valor : null);

// Mais novo primeiro: por data e, na mesma data, o criado por último (pendente = ainda sem
// horário do servidor, o mais recente de todos).
function maisNovosPrimeiro(registros) {
  const criado = (r) => (typeof r.criadoEm?.toMillis === 'function' ? r.criadoEm.toMillis() : Infinity);
  return ordenarPorData(registros, 'data', true).sort(
    (a, b) => (a.data === b.data ? criado(b) - criado(a) : 0),
  );
}

export default function DetalhePreco({ navigation, route }) {
  const { pesquisa: valorPesquisa, item: valorItem } = route.params ?? {};
  const { user } = useAuth();
  const pesquisa = pesquisaDe(valorPesquisa);
  const item = itemDe(valorPesquisa, valorItem);
  const { itens, carregando, erro } = useColecao('precos', {
    publica: true,
    filtros: [['pesquisa', '==', valorPesquisa ?? null]],
    ativo: Boolean(item),
  });

  const registros = useMemo(() => itens.filter((r) => r.item === valorItem), [itens, valorItem]);
  const recentes = useMemo(() => maisNovosPrimeiro(registros), [registros]);

  if (!item) {
    return (
      <Tela>
        <Vazio icone="search-outline" mensagem="Este item não existe na pesquisa de preços." />
      </Tela>
    );
  }
  if (carregando) {
    return (
      <Tela rolavel={false}>
        <Carregando />
      </Tela>
    );
  }
  if (erro) {
    return (
      <Tela>
        <Vazio icone="cloud-offline-outline" mensagem={erro} />
      </Tela>
    );
  }

  const resumo = resumoItem(registros, pesquisa.periodo);
  const dadosGrafico = dadosGraficoPreco(mediasPorPeriodo(registros, pesquisa.periodo));
  const registrar = () => navigation.navigate('FormPreco', { pesquisa: valorPesquisa, item: valorItem });

  return (
    <Tela>
      <CartaoVidro>
        <View style={styles.identificacao}>
          <Eyebrow>{pesquisa.rotulo}</Eyebrow>
          <Text style={tipografia.titulo} numberOfLines={2}>
            {item.rotulo}
          </Text>
          {resumo.mediaCentavos === null ? (
            <Text style={tipografia.apoio}>Sem preço ainda</Text>
          ) : (
            <>
              <Text style={styles.preco}>{`${formatarMoeda(resumo.mediaCentavos)} / ${item.unidade}`}</Text>
              <Text style={styles.variacao}>
                {textoVariacao(resumo.variacao)}
                {resumo.variacao ? ` · comparado com ${resumo.variacao.rotuloAnterior}` : ''}
              </Text>
            </>
          )}
        </View>
      </CartaoVidro>

      <CartaoVidro estilo={styles.secao}>
        <Eyebrow>Preços</Eyebrow>
        <View style={styles.lista}>
          {recentes.length === 0 ? (
            <Text style={tipografia.apoio}>Nenhum preço registrado.</Text>
          ) : (
            <>
              <GraficoBarras dados={dadosGrafico} unidade={`R$ / ${item.unidade}`} />
              {recentes.map((r) => (
                <CartaoItem
                  key={r.id}
                  titulo={`${formatarMoeda(r.precoCentavos)} / ${texto(r.unidade) ?? item.unidade} · ${formatarData(r.data)}`}
                  subtitulo={[texto(r.local), texto(r.nomePesquisador) ? `por ${r.nomePesquisador}` : null]
                    .filter(Boolean)
                    .join(' · ')}
                  pendente={r.pendente}
                  aoPressionar={
                    r.uid === user?.uid ? () => navigation.navigate('FormPreco', { id: r.id }) : undefined
                  }
                />
              ))}
            </>
          )}
        </View>
        <Botao titulo="Registrar preço" icone="add-outline" aoPressionar={registrar} />
      </CartaoVidro>
    </Tela>
  );
}

const styles = StyleSheet.create({
  identificacao: {
    gap: espaco.xs,
  },
  preco: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
    color: cores.verde,
  },
  variacao: {
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  secao: {
    marginTop: espaco.md,
  },
  lista: {
    marginVertical: espaco.md,
  },
});
