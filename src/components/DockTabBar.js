import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  ALTURA_DOCK,
  bordaVidro,
  cores,
  escalaPressionado,
  espaco,
  fonte,
  gradienteVidro,
  raio,
  sombraVidro,
  superficies,
  tamanho,
} from '../theme';

// Distância entre o dock e a borda inferior (acima da área segura) — spec §16.
const DISTANCIA_BORDA = 20;
const TAMANHO_ICONE = 22;
const TAMANHO_PONTO = 6;

// Barra de abas = dock flutuante de vidro (spec §16), passada como `tabBar` do bottom-tabs.
// Fica por cima das telas (position absolute); a Tela reserva ALTURA_DOCK embaixo para o
// conteúdo não ficar escondido. Cada aba informa `title` e `tabBarIcon` nas options.
export default function DockTabBar({ state, descriptors, navigation, insets }) {
  return (
    <View style={[styles.camada, { bottom: insets.bottom + DISTANCIA_BORDA }]}>
      <View style={styles.dock} accessibilityRole="tablist">
        <LinearGradient {...gradienteVidro} style={StyleSheet.absoluteFill} />
        {state.routes.map((route, indice) => {
          const { options } = descriptors[route.key];
          const focado = state.index === indice;
          const rotulo = options.tabBarLabel ?? options.title ?? route.name;
          const cor = focado ? cores.texto : cores.textoSecundario;

          const aoPressionar = () => {
            const evento = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            // Na aba já ativa, o próprio evento faz a pilha voltar ao início.
            if (!focado && !evento.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const aoSegurar = () => navigation.emit({ type: 'tabLongPress', target: route.key });

          return (
            <Pressable
              key={route.key}
              onPress={aoPressionar}
              onLongPress={aoSegurar}
              accessibilityRole="tab"
              accessibilityState={{ selected: focado }}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? rotulo}
              testID={options.tabBarButtonTestID}
              hitSlop={{ top: 6, bottom: 6 }}
              style={({ pressed }) => [styles.item, pressed && styles.pressionado]}
            >
              {options.tabBarIcon?.({ focused: focado, color: cor, size: TAMANHO_ICONE })}
              <Text style={[styles.rotulo, { color: cor }]} numberOfLines={1}>
                {rotulo}
              </Text>
              <View style={[styles.ponto, !focado && styles.pontoOculto]} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Altura do pill: ALTURA_DOCK (100) = dock + DISTANCIA_BORDA + folga de 16.
const ALTURA_PILL = ALTURA_DOCK - DISTANCIA_BORDA - espaco.md;

const styles = StyleSheet.create({
  camada: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: espaco.md,
    // Toques fora do pill passam para a tela de baixo.
    pointerEvents: 'box-none',
  },
  dock: {
    width: '100%',
    maxWidth: 420,
    height: ALTURA_PILL,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: espaco.sm,
    borderRadius: raio.pill,
    overflow: 'hidden',
    // Base sob o gradiente de vidro: o conteúdo rola por baixo e, sem blur (spec §16), o texto
    // de trás não pode competir com os rótulos.
    backgroundColor: superficies.campo,
    ...bordaVidro,
    ...sombraVidro,
  },
  item: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: raio.pill,
  },
  pressionado: {
    transform: [{ scale: escalaPressionado.botao }],
  },
  rotulo: {
    marginTop: 2,
    fontFamily: fonte.medio,
    fontSize: tamanho.legenda,
  },
  ponto: {
    width: TAMANHO_PONTO,
    height: TAMANHO_PONTO,
    borderRadius: TAMANHO_PONTO / 2,
    marginTop: 3,
    backgroundColor: cores.vermelho,
  },
  // Some sem tirar o espaço: os ícones não pulam ao trocar de aba.
  pontoOculto: {
    opacity: 0,
  },
});
