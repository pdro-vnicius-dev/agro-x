import { StyleSheet, Text, View } from 'react-native';

import { comOpacidade, cores, fonte, raio, tamanho } from '../theme';

// Pill de status: ponto de 6px + texto, fundo da cor a 10%.
// Verde → "Em dia"/"Ativo"; vermelho → "Atrasado"/"Atenção" (vermelho só para atenção).
export default function BadgeStatus({ texto, cor = cores.verde }) {
  return (
    <View style={[styles.badge, { backgroundColor: comOpacidade(cor, 0.1) }]}>
      <View style={[styles.ponto, { backgroundColor: cor }]} />
      <Text style={[styles.texto, { color: cor }]} numberOfLines={1}>
        {texto}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: raio.pill,
  },
  ponto: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  texto: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.eyebrow,
  },
});
