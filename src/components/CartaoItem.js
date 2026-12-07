import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  bordaVidro,
  cores,
  escalaPressionado,
  espaco,
  fonte,
  raio,
  superficies,
  tamanho,
} from '../theme';

// Linha de lista em vidro leve (sem gradiente/sombra: listas longas ficam leves no Android).
// `direita` aceita texto (vira valor em destaque) ou um elemento (ex.: <BadgeStatus />).
export default function CartaoItem({ titulo, subtitulo, direita, pendente = false, aoPressionar }) {
  return (
    <Pressable
      onPress={aoPressionar}
      disabled={!aoPressionar}
      accessibilityRole={aoPressionar ? 'button' : undefined}
      style={({ pressed }) => [styles.item, pressed && styles.pressionado]}
    >
      <View style={styles.textos}>
        <Text style={styles.titulo} numberOfLines={1}>
          {titulo}
        </Text>
        {subtitulo ? (
          <Text style={styles.subtitulo} numberOfLines={2}>
            {subtitulo}
          </Text>
        ) : null}
        {pendente ? <Text style={styles.pendente}>⏳ sincronizando</Text> : null}
      </View>
      {typeof direita === 'string' || typeof direita === 'number' ? (
        <Text style={styles.valorDireita} numberOfLines={1}>
          {direita}
        </Text>
      ) : (
        direita ?? null
      )}
      {aoPressionar ? <Ionicons name="chevron-forward" size={18} color={cores.textoTerciario} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm + espaco.xs,
    minHeight: 64,
    paddingVertical: 14,
    paddingHorizontal: espaco.md,
    marginBottom: espaco.sm,
    borderRadius: raio.bloco,
    backgroundColor: superficies.pill,
    ...bordaVidro,
  },
  pressionado: {
    backgroundColor: superficies.pillPressionada,
    transform: [{ scale: escalaPressionado.cartao }],
  },
  textos: {
    flex: 1,
  },
  titulo: {
    fontFamily: fonte.medio,
    fontSize: tamanho.normal,
    color: cores.texto,
  },
  subtitulo: {
    marginTop: 2,
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  pendente: {
    marginTop: espaco.xs,
    fontFamily: fonte.medio,
    fontSize: tamanho.eyebrow,
    color: cores.textoTerciario,
  },
  valorDireita: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
    color: cores.texto,
  },
});
