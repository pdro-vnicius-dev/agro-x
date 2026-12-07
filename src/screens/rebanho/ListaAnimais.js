import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import BadgeAlerta from '../../components/BadgeAlerta';
import BotaoFlutuante, { TAMANHO_BOTAO_FLUTUANTE } from '../../components/BotaoFlutuante';
import Campo from '../../components/Campo';
import CartaoItem from '../../components/CartaoItem';
import Carregando from '../../components/Carregando';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { ESPECIES, SEXOS, STATUS_ANIMAL } from '../../constantes';
import useColecao from '../../hooks/useColecao';
import { espaco } from '../../theme';
import { calcularAlertas } from '../../utils/alertas';
import { TODAS, alertaPorAnimal, filtrarAnimais, rotuloDe } from '../../utils/animais';
import { hojeISO } from '../../utils/datas';

const OPCOES_ESPECIE = [{ valor: TODAS, rotulo: 'Todas' }, ...ESPECIES];

// Lista do rebanho em tempo real: busca por brinco/nome, filtros de espécie e situação
// (padrão: ativos), badge de dose atrasada/próxima e "+" para cadastrar.
export default function ListaAnimais({ navigation }) {
  const { itens: animais, carregando, erro } = useColecao('animais');
  const { itens: manejos } = useColecao('manejos');
  const [busca, setBusca] = useState('');
  const [especie, setEspecie] = useState(TODAS);
  const [status, setStatus] = useState('ativo');

  const visiveis = useMemo(
    () => filtrarAnimais(animais, { busca, especie, status }),
    [animais, busca, especie, status],
  );
  const alertas = useMemo(
    () => alertaPorAnimal(calcularAlertas(manejos, animais, hojeISO())),
    [manejos, animais],
  );

  const novoAnimal = () => navigation.navigate('FormAnimal');

  function conteudo() {
    if (carregando) return <Carregando />;
    if (erro) return <Vazio icone="cloud-offline-outline" mensagem={erro} />;
    if (animais.length === 0) {
      return (
        <Vazio
          icone="paw-outline"
          mensagem="Nenhum animal cadastrado ainda. Comece pelo brinco do primeiro."
          acao={{ titulo: 'Cadastrar animal', aoPressionar: novoAnimal }}
        />
      );
    }
    return (
      <FlatList
        data={visiveis}
        keyExtractor={(animal) => animal.id}
        renderItem={({ item }) => (
          <ItemAnimal
            animal={item}
            alerta={alertas[item.id]}
            aoPressionar={() => navigation.navigate('DetalheAnimal', { id: item.id })}
          />
        )}
        // Elemento (não componente): o campo de busca não é recriado a cada letra.
        ListHeaderComponent={
          <Filtros
            busca={busca}
            aoBuscar={setBusca}
            especie={especie}
            aoMudarEspecie={setEspecie}
            status={status}
            aoMudarStatus={setStatus}
          />
        }
        ListEmptyComponent={
          <Vazio icone="search-outline" mensagem="Nenhum animal encontrado com esses filtros." />
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      />
    );
  }

  return (
    <View style={styles.raiz}>
      <Tela rolavel={false}>{conteudo()}</Tela>
      {carregando || erro ? null : (
        <BotaoFlutuante rotulo="Cadastrar animal" aoPressionar={novoAnimal} />
      )}
    </View>
  );
}

function Filtros({ busca, aoBuscar, especie, aoMudarEspecie, status, aoMudarStatus }) {
  return (
    <View>
      <Campo
        valor={busca}
        aoMudar={aoBuscar}
        placeholder="Buscar por brinco ou nome"
        accessibilityLabel="Buscar por brinco ou nome"
        autoCorrect={false}
        returnKeyType="search"
      />
      <Seletor rotulo="Espécie" opcoes={OPCOES_ESPECIE} valor={especie} aoMudar={aoMudarEspecie} />
      <Seletor rotulo="Situação" opcoes={STATUS_ANIMAL} valor={status} aoMudar={aoMudarStatus} />
    </View>
  );
}

function ItemAnimal({ animal, alerta, aoPressionar }) {
  const detalhes = [
    animal.nome,
    rotuloDe(ESPECIES, animal.especie),
    rotuloDe(SEXOS, animal.sexo),
    animal.raca,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <CartaoItem
      titulo={`Brinco ${animal.brinco}`}
      subtitulo={detalhes}
      pendente={animal.pendente}
      direita={
        alerta ? (
          // O View centraliza o badge na linha (o BadgeStatus se alinha ao topo sozinho).
          <View>
            <BadgeAlerta tipo={alerta.tipo} quantidade={alerta.quantidade} />
          </View>
        ) : null
      }
      aoPressionar={aoPressionar}
    />
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
  // Espaço no fim para o último animal não ficar embaixo do "+".
  lista: {
    flexGrow: 1,
    paddingBottom: TAMANHO_BOTAO_FLUTUANTE + espaco.md,
  },
});
