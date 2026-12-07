import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { bordaVidro, cores, espaco, fonte, superficies, tamanho } from '../theme';
import Botao from './Botao';

// Estado vazio de lista: ícone em bolha de vidro, mensagem e ação opcional.
export default function Vazio({ icone, mensagem, acao }) {
  return (
    <View style={styles.vazio}>
      <View style={styles.bolha}>
        <Ionicons name={icone} size={30} color={cores.textoTerciario} />
      </View>
      <Text style={styles.mensagem}>{mensagem}</Text>
      {acao ? <Botao titulo={acao.titulo} aoPressionar={acao.aoPressionar} estilo={styles.acao} /> : null}
    </View>
  );
}

const TAMANHO_BOLHA = 68;

const styles = StyleSheet.create({
  vazio: {
    alignItems: 'center',
    paddingVertical: espaco.xl,
    paddingHorizontal: espaco.lg,
  },
  bolha: {
    width: TAMANHO_BOLHA,
    height: TAMANHO_BOLHA,
    borderRadius: TAMANHO_BOLHA / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: superficies.pill,
    ...bordaVidro,
  },
  mensagem: {
    marginTop: espaco.md,
    textAlign: 'center',
    fontFamily: fonte.regular,
    fontSize: tamanho.normal,
    lineHeight: 22,
    color: cores.textoSecundario,
  },
  acao: {
    marginTop: espaco.lg,
  },
});
