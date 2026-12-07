import Ionicons from '@expo/vector-icons/Ionicons';
import { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { cores, espaco, fonte, tamanho } from '../theme';
import { deISO, formatarData, paraISO } from '../utils/datas';
import { ErroCampo, RotuloCampo, estilosCampo } from './Campo';

// Campo de data (Android-first): abre o calendário nativo e devolve 'AAAA-MM-DD' (ou null ao limpar).
export default function CampoData({ rotulo, valor, aoMudar, erro, opcional = false }) {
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
