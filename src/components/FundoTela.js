import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { cores, gradienteFundo, orbes } from '../theme';

// Orbe = círculo grande e estático. A borda suave vem de um gradiente radial igual ao da
// referência (cor → transparente aos 70%), não de blur — que no Android é caro/instável.
function Orbe({ cor, diametro, posicao }) {
  // Mesma cor com alfa 0: degradar para 'transparent' (preto transparente) sujaria o meio-tom.
  const semAlfa = cor.replace(/[\d.]+\)$/, '0)');
  return (
    <View
      style={[
        styles.orbe,
        posicao,
        {
          width: diametro,
          height: diametro,
          backgroundImage: `radial-gradient(circle, ${cor} 0%, ${semAlfa} 70%)`,
        },
      ]}
    />
  );
}

export default function FundoTela({ children }) {
  const { width: L, height: A } = useWindowDimensions();

  return (
    <View style={styles.raiz}>
      <LinearGradient {...gradienteFundo} style={StyleSheet.absoluteFill} />
      <View style={styles.camadaOrbes}>
        <Orbe cor={orbes.areia} diametro={L * 1.5} posicao={{ top: -L * 0.55, left: -L * 0.6 }} />
        <Orbe cor={orbes.verde} diametro={L * 1.2} posicao={{ top: A * 0.22, right: -L * 0.55 }} />
        <Orbe cor={orbes.rosado} diametro={L * 1.1} posicao={{ bottom: A * 0.02, left: -L * 0.5 }} />
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
    backgroundColor: cores.areia100,
  },
  camadaOrbes: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
    pointerEvents: 'none',
  },
  orbe: {
    position: 'absolute',
  },
});
