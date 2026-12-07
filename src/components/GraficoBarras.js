import { StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte, raio, tamanho } from '../theme';

const ALTURA_BARRAS = 130;

function formatarValor(n) {
  return String(Math.round(n * 10) / 10).replace('.', ',');
}

// Gráfico de barras feito com Views (sem lib): cada barra verde sobre a trilha areia,
// com altura proporcional ao maior valor.
export default function GraficoBarras({ dados, unidade }) {
  if (!dados || dados.length === 0) return null;

  const maior = Math.max(0, ...dados.map((d) => d.valor));
  const descricao = dados.map((d) => `${d.rotulo}: ${formatarValor(d.valor)} ${unidade ?? ''}`).join(', ');

  return (
    <View accessible accessibilityLabel={`Gráfico de barras. ${descricao}`}>
      {unidade ? <Text style={styles.unidade}>Valores em {unidade}</Text> : null}
      <View style={styles.colunas}>
        {dados.map((d, i) => {
          const proporcao = maior > 0 ? Math.max(0, d.valor) / maior : 0;
          return (
            <View key={`${d.rotulo}-${i}`} style={styles.coluna}>
              <Text style={styles.valor} numberOfLines={1} adjustsFontSizeToFit>
                {formatarValor(d.valor)}
              </Text>
              <View style={styles.trilha}>
                <View
                  style={[styles.barra, { height: `${proporcao * 100}%` }, d.valor > 0 && styles.barraMinima]}
                />
              </View>
              <Text style={styles.rotulo} numberOfLines={1} adjustsFontSizeToFit>
                {d.rotulo}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  unidade: {
    alignSelf: 'flex-end',
    marginBottom: espaco.sm,
    fontFamily: fonte.medio,
    fontSize: tamanho.eyebrow,
    color: cores.textoTerciario,
  },
  colunas: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: espaco.xs,
  },
  coluna: {
    flex: 1,
    alignItems: 'center',
  },
  valor: {
    marginBottom: espaco.xs,
    fontFamily: fonte.medio,
    fontSize: tamanho.legenda,
    color: cores.textoSecundario,
  },
  trilha: {
    width: 18,
    height: ALTURA_BARRAS,
    justifyContent: 'flex-end',
    borderRadius: raio.pill,
    backgroundColor: cores.trilha,
    overflow: 'hidden',
  },
  barra: {
    width: '100%',
    borderRadius: raio.pill,
    backgroundColor: cores.verde,
  },
  barraMinima: {
    minHeight: 6,
  },
  rotulo: {
    marginTop: 6,
    fontFamily: fonte.regular,
    fontSize: tamanho.legenda,
    color: cores.textoTerciario,
  },
});
