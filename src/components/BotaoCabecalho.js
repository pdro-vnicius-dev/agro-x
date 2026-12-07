import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

import { cores, escalaPressionado } from '../theme';

// Botão de ícone para headerRight/headerLeft das pilhas (ex.: Perfil no Painel).
export default function BotaoCabecalho({ icone, rotulo, aoPressionar }) {
  return (
    <Pressable
      onPress={aoPressionar}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      hitSlop={8}
      style={({ pressed }) => [styles.botao, pressed && styles.pressionado]}
    >
      <Ionicons name={icone} size={28} color={cores.texto} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  botao: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressionado: {
    transform: [{ scale: escalaPressionado.botao }],
  },
});
