import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import {
  bordaVidro,
  cores,
  escalaPressionado,
  fonte,
  raio,
  sombraPrimaria,
  superficies,
  tamanho,
} from '../theme';

// primario = pill verde; secundario = pill de vidro; escuro = ação de destaque neutra;
// perigo = vermelho (só para ações destrutivas, ex.: excluir).
const VARIANTES = {
  primario: {
    fundo: cores.verde,
    fundoPressionado: cores.verdeClaro,
    texto: cores.branco,
    extra: sombraPrimaria,
  },
  secundario: {
    fundo: superficies.pill,
    fundoPressionado: superficies.pillPressionada,
    texto: cores.texto,
    extra: bordaVidro,
  },
  escuro: { fundo: cores.texto, fundoPressionado: cores.texto, texto: cores.branco },
  perigo: { fundo: cores.vermelho, fundoPressionado: cores.vermelho, texto: cores.branco },
};

export default function Botao({
  titulo,
  aoPressionar,
  variante = 'primario',
  icone,
  carregando = false,
  desabilitado = false,
  estilo,
}) {
  const v = VARIANTES[variante] ?? VARIANTES.primario;
  const inativo = desabilitado || carregando;

  return (
    <Pressable
      onPress={aoPressionar}
      disabled={inativo}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: inativo, busy: carregando }}
      style={({ pressed }) => [
        styles.botao,
        v.extra,
        { backgroundColor: pressed ? v.fundoPressionado : v.fundo },
        pressed && styles.pressionado,
        desabilitado && styles.desabilitado,
        estilo,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={v.texto} />
      ) : (
        <>
          {icone ? <Ionicons name={icone} size={18} color={v.texto} /> : null}
          <Text style={[styles.titulo, { color: v.texto }]} numberOfLines={1}>
            {titulo}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    minHeight: 50,
    paddingHorizontal: 22,
    borderRadius: raio.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pressionado: {
    transform: [{ scale: escalaPressionado.botao }],
  },
  desabilitado: {
    opacity: 0.5,
  },
  titulo: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
    letterSpacing: -0.1,
  },
});
