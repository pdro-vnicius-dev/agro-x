import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cores, fonte, raio, sombra, superficies, tamanho } from '../theme';
import { ErroCampo, RotuloCampo, estilosCampo } from './Campo';

const ALTURA_CHIP = 34;
const FOLGA = 4;

// Chips no estilo do filtro da referência: trilho translúcido; o selecionado fica branco,
// com sombra leve e texto primário. Quebra linha quando há muitas opções (todas visíveis).
export default function Seletor({ rotulo, opcoes, valor, aoMudar, erro }) {
  return (
    <View style={estilosCampo.grupo}>
      {rotulo ? <RotuloCampo>{rotulo}</RotuloCampo> : null}
      <View accessibilityRole="radiogroup" style={[styles.trilho, erro ? estilosCampo.comErro : null]}>
        {opcoes.map((opcao) => {
          const ativo = opcao.valor === valor;
          return (
            <Pressable
              key={String(opcao.valor)}
              onPress={() => aoMudar(opcao.valor)}
              accessibilityRole="radio"
              accessibilityState={{ checked: ativo }}
              style={[styles.chip, ativo && styles.chipAtivo]}
            >
              <Text style={[styles.textoChip, ativo && styles.textoAtivo]} numberOfLines={1}>
                {opcao.rotulo}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <ErroCampo>{erro}</ErroCampo>
    </View>
  );
}

const styles = StyleSheet.create({
  trilho: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: FOLGA,
    padding: FOLGA,
    // Metade da altura de uma linha: vira pill numa linha só e bloco arredondado se quebrar.
    borderRadius: (ALTURA_CHIP + 2 * FOLGA) / 2,
    backgroundColor: superficies.bloco,
    borderWidth: 1,
    borderColor: cores.divisor,
  },
  chip: {
    minHeight: ALTURA_CHIP,
    paddingHorizontal: 14,
    borderRadius: raio.pill,
    justifyContent: 'center',
  },
  chipAtivo: {
    backgroundColor: cores.branco,
    ...sombra,
  },
  textoChip: {
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  textoAtivo: {
    color: cores.texto,
  },
});
