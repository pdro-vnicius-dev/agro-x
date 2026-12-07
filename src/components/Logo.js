import { Image, StyleSheet } from 'react-native';

import { raio } from '../theme';

// completa: arquivo original (muita margem creme) — Login, Cadastro, Splash.
// recorte: só o wordmark — cabeçalhos e lugares pequenos.
const IMAGENS = {
  completa: { fonte: require('../../assets/brand/logo-agrox.jpg'), proporcao: 1408 / 768 },
  recorte: { fonte: require('../../assets/brand/logo-agrox-recorte.png'), proporcao: 897 / 224 },
};

// `altura` é a altura da imagem inteira; a largura sai da proporção do arquivo.
export default function Logo({ altura = 120, variante = 'completa' }) {
  const imagem = IMAGENS[variante] ?? IMAGENS.completa;
  return (
    <Image
      source={imagem.fonte}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="AGRO X"
      style={[
        styles.logo,
        {
          height: altura,
          width: altura * imagem.proporcao,
          // Cantos suaves no retângulo creme sem cortar as letras do recorte em alturas pequenas.
          borderRadius: Math.min(raio.bloco, altura / 4),
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  logo: {
    alignSelf: 'center',
  },
});
