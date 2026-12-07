import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import { comOpacidade, cores, espaco, fonte, tamanho } from '../theme';
import CartaoVidro from './CartaoVidro';

// Resumo do Painel/Financeiro: ícone em bolha colorida, título e valor.
// A cor fica no ícone; o valor permanece em texto primário, salvo `corValor` (texto pontual, ex.: saídas).
export default function CardResumo({
  titulo,
  valor,
  icone,
  cor = cores.verde,
  corValor = cores.texto,
  aoPressionar,
  estilo,
}) {
  return (
    <CartaoVidro aoPressionar={aoPressionar} estilo={[styles.cartao, estilo]}>
      <View style={styles.linha}>
        <View style={[styles.bolha, { backgroundColor: comOpacidade(cor, 0.1) }]}>
          <Ionicons name={icone} size={20} color={cor} />
        </View>
        <View style={styles.textos}>
          <Text style={styles.titulo} numberOfLines={2}>
            {titulo}
          </Text>
          <Text style={[styles.valor, { color: corValor }]} numberOfLines={1} adjustsFontSizeToFit>
            {valor}
          </Text>
        </View>
        {aoPressionar ? <Ionicons name="chevron-forward" size={18} color={cores.textoTerciario} /> : null}
      </View>
    </CartaoVidro>
  );
}

const TAMANHO_BOLHA = 42;

const styles = StyleSheet.create({
  cartao: {
    padding: espaco.md,
    marginBottom: espaco.sm + espaco.xs,
  },
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm + espaco.xs,
  },
  bolha: {
    width: TAMANHO_BOLHA,
    height: TAMANHO_BOLHA,
    borderRadius: TAMANHO_BOLHA / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textos: {
    flex: 1,
  },
  titulo: {
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  valor: {
    marginTop: 2,
    fontFamily: fonte.semibold,
    fontSize: tamanho.kpi,
    letterSpacing: -0.2,
    color: cores.texto,
  },
});
