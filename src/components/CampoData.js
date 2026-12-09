import Ionicons from '@expo/vector-icons/Ionicons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte, tamanho } from '../theme';
import { deISO, formatarData, lerDataDigitada, paraISO } from '../utils/datas';
import Campo, { ErroCampo, RotuloCampo, estilosCampo } from './Campo';

// No navegador não há calendário nativo: a data é digitada como DD/MM/AAAA.
function CampoDataWeb({ rotulo, valor, aoMudar, erro }) {
  const [texto, setTexto] = useState(valor ? formatarData(valor) : '');
  const [formatoInvalido, setFormatoInvalido] = useState(false);

  // Acompanha mudanças vindas de fora (ex.: formulário carregando um registro salvo).
  const [valorAnterior, setValorAnterior] = useState(valor);
  if (valor !== valorAnterior) {
    setValorAnterior(valor);
    setTexto(valor ? formatarData(valor) : '');
    setFormatoInvalido(false);
  }

  // A data nunca fica com o valor antigo: texto vazio ou inválido devolve null ao formulário.
  // setValorAnterior evita que a própria emissão do campo dispare o reset de "valor vindo de fora".
  function emitir(novo) {
    setValorAnterior(novo);
    aoMudar(novo);
  }

  function aoSair() {
    const digitado = texto.trim();
    if (!digitado) {
      setFormatoInvalido(false);
      emitir(null);
      return;
    }
    const iso = lerDataDigitada(digitado);
    setFormatoInvalido(!iso);
    emitir(iso ?? null);
  }

  return (
    <Campo
      rotulo={rotulo}
      valor={texto}
      aoMudar={setTexto}
      onBlur={aoSair}
      placeholder="DD/MM/AAAA"
      keyboardType="numbers-and-punctuation"
      erro={formatoInvalido ? 'Use o formato DD/MM/AAAA' : erro}
    />
  );
}

// Campo de data (Android-first): abre o calendário nativo e devolve 'AAAA-MM-DD' (ou null ao limpar).
export default function CampoData(props) {
  if (Platform.OS === 'web') return <CampoDataWeb {...props} />;
  return <CampoDataNativo {...props} />;
}

function CampoDataNativo({ rotulo, valor, aoMudar, erro, opcional = false }) {
  function abrir() {
    DateTimePickerAndroid.open({
      value: valor ? deISO(valor) : new Date(),
      mode: 'date',
      // onValueChange só dispara ao confirmar; cancelar não muda nada.
      onValueChange: (_evento, data) => {
        if (data) aoMudar(paraISO(data));
      },
    });
  }

  return (
    <View style={estilosCampo.grupo}>
      {rotulo ? <RotuloCampo>{rotulo}</RotuloCampo> : null}
      <View style={styles.linha}>
        <Pressable
          onPress={abrir}
          accessibilityRole="button"
          accessibilityLabel={`${rotulo ?? 'Data'}: ${valor ? formatarData(valor) : 'nenhuma'}`}
          style={[estilosCampo.caixa, styles.caixa, erro ? estilosCampo.comErro : null]}
        >
          <Text style={[estilosCampo.texto, !valor && styles.vazio]}>
            {valor ? formatarData(valor) : 'Selecionar data'}
          </Text>
          <Ionicons name="calendar-outline" size={20} color={cores.textoSecundario} />
        </Pressable>
        {opcional && valor ? (
          <Pressable
            onPress={() => aoMudar(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Limpar data"
            style={styles.limpar}
          >
            <Text style={styles.textoLimpar}>Limpar</Text>
          </Pressable>
        ) : null}
      </View>
      <ErroCampo>{erro}</ErroCampo>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm,
  },
  caixa: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  vazio: {
    color: cores.textoTerciario,
  },
  limpar: {
    paddingHorizontal: espaco.sm,
    paddingVertical: espaco.sm,
  },
  textoLimpar: {
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
});
