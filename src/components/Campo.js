import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { cores, espaco, fonte, raio, superficies, tamanho } from '../theme';

// Peças compartilhadas com CampoData e Seletor (mesmo rótulo, caixa e erro).
export function RotuloCampo({ children }) {
  return <Text style={estilosCampo.rotulo}>{children}</Text>;
}

export function ErroCampo({ children }) {
  if (!children) return null;
  return <Text style={estilosCampo.erro}>{children}</Text>;
}

export default function Campo({ rotulo, valor, aoMudar, erro, onFocus, onBlur, style, ...props }) {
  const [focado, setFocado] = useState(false);

  return (
    <View style={estilosCampo.grupo}>
      {rotulo ? <RotuloCampo>{rotulo}</RotuloCampo> : null}
      <TextInput
        value={valor}
        onChangeText={aoMudar}
        accessibilityLabel={rotulo}
        placeholderTextColor={cores.textoTerciario}
        cursorColor={cores.verde}
        selectionColor={cores.verde}
        {...props}
        onFocus={(e) => {
          setFocado(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocado(false);
          onBlur?.(e);
        }}
        style={[
          estilosCampo.caixa,
          estilosCampo.texto,
          props.multiline && estilosCampo.multilinha,
          focado && estilosCampo.focado,
          erro ? estilosCampo.comErro : null,
          style,
        ]}
      />
      <ErroCampo>{erro}</ErroCampo>
    </View>
  );
}

export const estilosCampo = StyleSheet.create({
  grupo: {
    marginBottom: espaco.md,
  },
  rotulo: {
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
    marginBottom: 6,
  },
  caixa: {
    minHeight: 50,
    paddingHorizontal: espaco.md,
    paddingVertical: 12,
    borderRadius: raio.bloco,
    backgroundColor: superficies.campo,
    borderWidth: 1,
    borderColor: cores.divisor,
  },
  texto: {
    fontFamily: fonte.regular,
    fontSize: tamanho.normal,
    color: cores.texto,
  },
  multilinha: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  focado: {
    borderColor: cores.verde,
  },
  comErro: {
    borderColor: cores.vermelho,
  },
  erro: {
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.vermelho,
    marginTop: 6,
  },
});
