import { Alert, StyleSheet, Text, View } from 'react-native';

import BadgeStatus from '../../components/BadgeStatus';
import Botao from '../../components/Botao';
import Carregando from '../../components/Carregando';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { ESPECIES, SEXOS, STATUS_ANIMAL } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumento } from '../../hooks/useColecao';
import { excluirEmCascata } from '../../services/firestore';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { rotuloDe } from '../../utils/animais';
import { formatarData } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import MiniaturaAnimal from './MiniaturaAnimal';

// Excluir o animal leva junto os manejos e pesagens dele (spec §8.5).
const FILHOS_ANIMAL = [
  { colecao: 'manejos', campo: 'animalId' },
  { colecao: 'pesagens', campo: 'animalId' },
];

// Vermelho fica para alertas: vendido e morto são informação, em tons neutros.
const COR_STATUS = {
  ativo: cores.verde,
  vendido: cores.textoSecundario,
  morto: cores.textoTerciario,
};

export default function DetalheAnimal({ navigation, route }) {
  const { id } = route.params;
  const { user } = useAuth();
  const { dado: animal, carregando, erro } = useDocumento('animais', id);
  // Só lê a foto se ela existe: ler documento inexistente é recusado pelas regras.
  const { dado: foto } = useDocumento('fotosAnimais', id, { ativo: animal?.temFoto === true });

  if (carregando) {
    return (
      <Tela rolavel={false}>
        <Carregando />
      </Tela>
    );
  }
  if (erro || !animal) {
    return (
      <Tela>
        <Vazio
          icone={erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={erro ?? 'Este animal não existe mais.'}
        />
      </Tela>
    );
  }

  function confirmarExclusao() {
    const extras = animal.temFoto ? [`fotosAnimais/${id}`] : [];
    // Sem await: volta para a lista na hora; o lote some com o animal assim que é montado.
    excluirEmCascata('animais', id, user.uid, FILHOS_ANIMAL, extras).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.popTo('ListaAnimais');
  }

  function aoExcluir() {
    Alert.alert(
      'Excluir animal?',
      `O brinco ${animal.brinco} será apagado junto com os manejos, as pesagens e a foto dele. Não dá para desfazer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
      ],
    );
  }

  return (
    <Tela>
      <CartaoVidro>
        <View style={styles.topo}>
          <MiniaturaAnimal base64={foto?.base64} />
          <View style={styles.identificacao}>
            <Eyebrow>{rotuloDe(ESPECIES, animal.especie)}</Eyebrow>
            <Text style={tipografia.titulo} numberOfLines={2}>
              Brinco {animal.brinco}
            </Text>
            {animal.nome ? <Text style={tipografia.apoio}>{animal.nome}</Text> : null}
            <BadgeStatus
              texto={rotuloDe(STATUS_ANIMAL, animal.status)}
              cor={COR_STATUS[animal.status] ?? cores.textoSecundario}
            />
          </View>
        </View>
        {animal.pendente ? <Text style={styles.pendente}>⏳ sincronizando</Text> : null}

        <View style={styles.dados}>
          <Linha rotulo="Sexo" valor={rotuloDe(SEXOS, animal.sexo)} />
          <Linha rotulo="Raça" valor={animal.raca} />
          <Linha
            rotulo="Nascimento"
            valor={animal.nascimento ? formatarData(animal.nascimento) : null}
          />
          {animal.sexo === 'femea' ? (
            <Linha
              rotulo="Previsão de parto"
              valor={animal.previsaoParto ? formatarData(animal.previsaoParto) : null}
            />
          ) : null}
        </View>

        {animal.obs ? (
          <View style={styles.obs}>
            <Eyebrow>Observações</Eyebrow>
            <Text style={[tipografia.corpo, styles.textoObs]}>{animal.obs}</Text>
          </View>
        ) : null}
      </CartaoVidro>

      <View style={styles.acoes}>
        <Botao
          titulo="Editar"
          variante="secundario"
          icone="create-outline"
          aoPressionar={() => navigation.navigate('FormAnimal', { id })}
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
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
  },
  identificacao: {
    flex: 1,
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
  obs: {
    marginTop: espaco.md,
  },
  textoObs: {
    marginTop: espaco.xs,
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
