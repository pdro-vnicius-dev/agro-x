import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { cores, espaco } from '../theme';

export default function Carregando() {
  return (
    <View style={styles.centro} accessibilityLabel="Carregando">
      <ActivityIndicator size="large" color={cores.verde} />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: espaco.xl,
  },
});
