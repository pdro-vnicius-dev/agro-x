import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import BadgeStatus from '../../components/BadgeStatus';
import BotaoFlutuante, { TAMANHO_BOTAO_FLUTUANTE } from '../../components/BotaoFlutuante';
import CartaoItem from '../../components/CartaoItem';
import Carregando from '../../components/Carregando';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { STATUS_PLANTIO } from '../../constantes';
import useColecao from '../../hooks/useColecao';
import { cores, espaco } from '../../theme';
import { rotuloDe } from '../../utils/animais';
import {
  FILTRO_NAO_COLHIDOS,
  FILTROS_PLANTIO,
  filtrarPlantios,
  subtituloPlantio,
} from '../../utils/plantios';

// Colhido é informação (neutro); planejado e plantado usam o verde da marca.
const COR_STATUS = {
  planejado: cores.textoSecundario,
  plantado: cores.verde,
  colhido: cores.textoTerciario,
};

// Lista de plantios em tempo real: filtro de situação (padrão: não colhidos) e "+" para cadastrar.
export default function ListaPlantios({ navigation }) {
  const { itens: plantios, carregando, erro } = useColecao('plantios');
  const [filtro, setFiltro] = useState(FILTRO_NAO_COLHIDOS);

  const visiveis = useMemo(() => filtrarPlantios(plantios, filtro), [plantios, filtro]);

  const novoPlantio = () => navigation.navigate('FormPlantio');

  function conteudo() {
    if (carregando) return <Carregando />;
    if (erro) return <Vazio icone="cloud-offline-outline" mensagem={erro} />;
    if (plantios.length === 0) {
      return (
        <Vazio
          icone="leaf-outline"
          mensagem="Nenhum plantio cadastrado ainda. Comece pela sua primeira roça."
          acao={{ titulo: 'Cadastrar plantio', aoPressionar: novoPlantio }}
        />
      );
    }
    return (
      <FlatList
        data={visiveis}
        keyExtractor={(plantio) => plantio.id}
        renderItem={({ item }) => (
          <CartaoItem
            titulo={item.cultura}
            subtitulo={subtituloPlantio(item)}
            pendente={item.pendente}
            direita={
              <View>
                <BadgeStatus
                  texto={rotuloDe(STATUS_PLANTIO, item.status)}
                  cor={COR_STATUS[item.status] ?? cores.textoSecundario}
                />
              </View>
            }
            aoPressionar={() => navigation.navigate('DetalhePlantio', { id: item.id })}
          />
        )}
        ListHeaderComponent={
          <Seletor rotulo="Situação" opcoes={FILTROS_PLANTIO} valor={filtro} aoMudar={setFiltro} />
        }
        ListEmptyComponent={
          <Vazio icone="search-outline" mensagem="Nenhum plantio encontrado com esse filtro." />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      />
    );
  }

  return (
    <View style={styles.raiz}>
      <Tela rolavel={false}>{conteudo()}</Tela>
      {carregando || erro ? null : (
        <BotaoFlutuante rotulo="Cadastrar plantio" aoPressionar={novoPlantio} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
  // Espaço no fim para o último plantio não ficar embaixo do "+".
  lista: {
    flexGrow: 1,
    paddingBottom: TAMANHO_BOTAO_FLUTUANTE + espaco.md,
  },
});
