import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, StyleSheet, View } from 'react-native';

import { fonteFoto } from '../../services/fotos';
import { bordaVidro, cores, raio, superficies } from '../../theme';

// Foto quadrada do animal (base64 de fotosAnimais) ou, sem foto, uma bolha de vidro com ícone.
export default function MiniaturaAnimal({ base64, tamanho = 88 }) {
  const forma = { width: tamanho, height: tamanho };

  if (base64) {
    return (
      <Image
        source={fonteFoto(base64)}
        resizeMode="cover"
        accessibilityRole="image"
        accessibilityLabel="Foto do animal"
        style={[styles.base, forma]}
      />
    );
  }

  return (
    <View style={[styles.base, styles.semFoto, forma]} accessibilityLabel="Animal sem foto">
      <Ionicons name="paw-outline" size={tamanho * 0.4} color={cores.textoTerciario} />
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: raio.bloco,
  },
  semFoto: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: superficies.pill,
    ...bordaVidro,
  },
});
