import { useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import BadgeStatus from '../../components/BadgeStatus';
import Botao from '../../components/Botao';
import Carregando from '../../components/Carregando';
import CartaoItem from '../../components/CartaoItem';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { STATUS_PLANTIO, TIPOS_ATIVIDADE } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useColecao, { useDocumento } from '../../hooks/useColecao';
import { excluirEmCascata } from '../../services/firestore';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { rotuloDe } from '../../utils/animais';
import { formatarData, hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import { ordenarPorData } from '../../utils/painel';
import { formatarArea, preenchidoVendaColheita } from '../../utils/plantios';

// Excluir o plantio leva junto as atividades dele; lançamentos com refId ficam (spec §8.5).
const FILHOS_PLANTIO = [{ colecao: 'atividades', campo: 'plantioId' }];

const COR_STATUS = {
  planejado: cores.textoSecundario,
  plantado: cores.verde,
  colhido: cores.textoTerciario,
};

export default function DetalhePlantio({ navigation, route }) {
  const { id } = route.params;
  const { user } = useAuth();
  const { dado: plantio, carregando, erro } = useDocumento('plantios', id);
  // Este listener fica aberto enquanto a tela existe: sem internet, a exclusão em cascata só
  // acha as atividades que já estão no cache local (spec §8.5).
  const { itens: atividades } = useColecao('atividades', { filtros: [['plantioId', '==', id]] });
  const linhaDoTempo = useMemo(() => ordenarPorData(atividades, 'data', true), [atividades]);

  if (carregando) {
    return (
      <Tela rolavel={false}>
        <Carregando />
      </Tela>
    );
  }
  if (erro || !plantio) {
    return (
      <Tela>
        <Vazio
          icone={erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={erro ?? 'Este plantio não existe mais.'}
        />
      </Tela>
    );
  }

  function confirmarExclusao() {
    // Sem await: volta para a lista na hora; o lote some com o plantio assim que é montado.
    excluirEmCascata('plantios', id, user.uid, FILHOS_PLANTIO, []).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.popTo('ListaPlantios');
  }

  function aoExcluir() {
    Alert.alert(
      'Excluir plantio?',
      `${plantio.cultura} será apagado junto com as atividades dele. Lançamentos financeiros ficam. Não dá para desfazer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
      ],
    );
  }

  function aoRegistrarVenda() {
    // Não muda a situação do plantio. `initial: false` mantém o Resumo Financeiro embaixo do
    // formulário: ao salvar, goBack() cai nele.
    navigation.navigate('FinanceiroTab', {
      screen: 'FormLancamento',
      initial: false,
      params: { preenchido: preenchidoVendaColheita({ ...plantio, id }, hojeISO()) },
    });
  }

  return (
    <Tela>
      <CartaoVidro>
        <View style={styles.identificacao}>
          <Eyebrow>Plantio</Eyebrow>
          <Text style={tipografia.titulo} numberOfLines={2}>
            {plantio.cultura}
          </Text>
          <BadgeStatus
            texto={rotuloDe(STATUS_PLANTIO, plantio.status)}
            cor={COR_STATUS[plantio.status] ?? cores.textoSecundario}
          />
        </View>
        {plantio.pendente ? <Text style={styles.pendente}>⏳ sincronizando</Text> : null}

        <View style={styles.dados}>
          <Linha rotulo="Área" valor={formatarArea(plantio.areaHa)} />
          <Linha rotulo="Local" valor={plantio.local} />
          <Linha
            rotulo="Data de plantio"
            valor={plantio.dataPlantio ? formatarData(plantio.dataPlantio) : null}
          />
          <Linha
            rotulo="Previsão de colheita"
            valor={plantio.previsaoColheita ? formatarData(plantio.previsaoColheita) : null}
          />
        </View>
      </CartaoVidro>

      <CartaoVidro estilo={styles.secao}>
        <Eyebrow>Atividades</Eyebrow>
        <View style={styles.lista}>
          {linhaDoTempo.length === 0 ? (
            <Text style={tipografia.apoio}>Nenhuma atividade registrada.</Text>
          ) : (
            linhaDoTempo.map((a) => (
              <CartaoItem
                key={a.id}
                titulo={rotuloDe(TIPOS_ATIVIDADE, a.tipo)}
                subtitulo={a.obs ? `${formatarData(a.data)} · ${a.obs}` : formatarData(a.data)}
                pendente={a.pendente}
                aoPressionar={() =>
                  navigation.navigate('FormAtividade', { plantioId: id, id: a.id })
                }
              />
            ))
          )}
        </View>
        <Botao
          titulo="+ Atividade"
          variante="secundario"
          aoPressionar={() => navigation.navigate('FormAtividade', { plantioId: id })}
        />
      </CartaoVidro>

      <Botao
        titulo="Registrar venda da colheita"
        icone="cash-outline"
        aoPressionar={aoRegistrarVenda}
        estilo={styles.vender}
      />

      <View style={styles.acoes}>
        <Botao
          titulo="Editar"
          variante="secundario"
          icone="create-outline"
          aoPressionar={() => navigation.navigate('FormPlantio', { id })}
          estilo={styles.acao}
        />
        <Botao
          titulo="Excluir"
          variante="perigo"
          icone="trash-outline"
          aoPressionar={aoExcluir}
          estilo={styles.acao}
        />
      </View>
    </Tela>
  );
}

function Linha({ rotulo, valor }) {
  return (
    <View style={styles.linha}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={[styles.valor, !valor && styles.semValor]}>{valor || 'Não informado'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  identificacao: {
    gap: espaco.xs,
  },
  pendente: {
    marginTop: espaco.sm,
    fontFamily: fonte.medio,
    fontSize: tamanho.eyebrow,
    color: cores.textoTerciario,
  },
  dados: {
    marginTop: espaco.md,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: espaco.md,
    paddingVertical: espaco.sm + espaco.xs,
    borderBottomWidth: 1,
    borderBottomColor: cores.divisor,
  },
  rotulo: {
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  valor: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.texto,
  },
  semValor: {
    color: cores.textoTerciario,
  },
  secao: {
    marginTop: espaco.md,
  },
  lista: {
    marginVertical: espaco.md,
  },
  vender: {
    marginTop: espaco.md,
  },
  acoes: {
    flexDirection: 'row',
    gap: espaco.sm + espaco.xs,
    marginTop: espaco.md,
  },
  acao: {
    flex: 1,
  },
});
