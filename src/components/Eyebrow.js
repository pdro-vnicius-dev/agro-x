import { StyleSheet, Text } from 'react-native';

import { cores, fonte, tamanho } from '../theme';

// Sobretítulo dos cartões: 11px, maiúsculas, espaçado, cinza terciário.
export default function Eyebrow({ children }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.eyebrow,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: cores.textoTerciario,
  },
});
