import { StyleSheet, Text, View } from 'react-native';

import { cores, fonte, raio, superficies, tamanho } from '../theme';

// Indicador pequeno (Painel, Resumo Financeiro). Legenda verde = bom; vermelha com ponto = atenção.
export default function KpiTile({ rotulo, valor, legenda, corLegenda = cores.textoSecundario, comPonto = false }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.rotulo} numberOfLines={1}>
        {rotulo}
      </Text>
      <Text style={styles.valor} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      {legenda ? (
        <View style={styles.linhaLegenda}>
          {comPonto ? <View style={[styles.ponto, { backgroundColor: corLegenda }]} /> : null}
          <Text style={[styles.legenda, { color: corLegenda }]} numberOfLines={2}>
            {legenda}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    padding: 14,
    borderRadius: raio.bloco,
    backgroundColor: superficies.bloco,
    borderWidth: 1,
    borderColor: cores.divisor,
  },
  rotulo: {
    fontFamily: fonte.regular,
    fontSize: tamanho.eyebrow,
    color: cores.textoSecundario,
  },
  valor: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.kpi,
    letterSpacing: -0.2,
    color: cores.texto,
    marginTop: 4,
  },
  linhaLegenda: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  ponto: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legenda: {
    flexShrink: 1,
    fontFamily: fonte.medio,
    fontSize: tamanho.legenda,
  },
});
