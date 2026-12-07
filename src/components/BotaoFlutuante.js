import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ALTURA_DOCK, cores, escalaPressionado, espaco, raio, sombraPrimaria } from '../theme';

// Diâmetro do botão: listas reservam esse espaço no fim para o último item não ficar embaixo dele.
export const TAMANHO_BOTAO_FLUTUANTE = 56;

// Botão redondo verde de "adicionar", no canto inferior direito e acima do dock flutuante.
// Posição absoluta em relação ao pai: coloque-o como irmão da <Tela>, num View que ocupa a tela
// inteira (assim não depende do padding nem do teclado da Tela).
export default function BotaoFlutuante({ rotulo, aoPressionar, icone = 'add' }) {
  const insets = useSafeAreaInsets();
  return (
    <Pressable
      onPress={aoPressionar}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      hitSlop={8}
      style={({ pressed }) => [
        styles.botao,
        { bottom: insets.bottom + ALTURA_DOCK },
        pressed && styles.pressionado,
      ]}
    >
      <Ionicons name={icone} size={30} color={cores.branco} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    position: 'absolute',
    right: espaco.md,
    width: TAMANHO_BOTAO_FLUTUANTE,
    height: TAMANHO_BOTAO_FLUTUANTE,
    borderRadius: raio.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: cores.verde,
    ...sombraPrimaria,
  },
  pressionado: {
    backgroundColor: cores.verdeClaro,
    transform: [{ scale: escalaPressionado.botao }],
  },
});
