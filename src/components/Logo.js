import { Image, StyleSheet } from 'react-native';

import { raio } from '../theme';

const LOGO = require('../../assets/brand/logo-agrox.jpg');
const PROPORCAO = 1408 / 768; // largura / altura do arquivo

// Logo oficial (fundo creme, combina com a areia). `altura` é a altura da imagem inteira.
export default function Logo({ altura = 120 }) {
  return (
    <Image
      source={LOGO}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="AGRO X"
      style={[styles.logo, { height: altura, width: altura * PROPORCAO }]}
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    alignSelf: 'center',
    borderRadius: raio.bloco,
  },
});
