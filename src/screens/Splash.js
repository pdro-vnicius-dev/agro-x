import { ActivityIndicator, StyleSheet, View } from 'react-native';

import Logo from '../components/Logo';
import Tela from '../components/Tela';
import { cores, espaco } from '../theme';

// Enquanto o Firebase não diz se há sessão salva: evita piscar o Login para quem já entrou.
export default function Splash() {
  return (
    <Tela rolavel={false} comDock={false}>
      <View style={styles.centro} accessibilityLabel="Carregando">
        <Logo altura={150} />
        <ActivityIndicator size="large" color={cores.verde} style={styles.indicador} />
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicador: {
    marginTop: espaco.xl,
  },
});
