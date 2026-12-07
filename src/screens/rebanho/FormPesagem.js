import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import CampoData from '../../components/CampoData';
import Carregando from '../../components/Carregando';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { buscarDoc, excluir, salvar } from '../../services/firestore';
import { espaco } from '../../theme';
import { hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import { montarPesagem, validarPesagem, valoresIniciaisPesagem } from '../../utils/pesagens';
import { temErros } from '../../utils/validacao';

// Registro (sem id) e edição (com id) de pesagem de um animal. Params: { animalId, id? }.
export default function FormPesagem({ navigation, route }) {
  const { animalId, id } = route.params;
  const [carga, setCarga] = useState({ pronto: !id, pesagem: null, erro: null });

  // Edição: lê a pesagem uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('pesagens', id)
      .then((pesagem) => {
        if (vivo) setCarga({ pronto: true, pesagem, erro: null });
      })
      .catch((e) => {
        if (vivo) setCarga({ pronto: true, pesagem: null, erro: mensagemErro(e) });
      });
    return () => {
      vivo = false;
    };
  }, [id]);

  if (!carga.pronto) {
    return (
      <Tela rolavel={false}>
        <Carregando />
      </Tela>
    );
  }
  if (carga.erro || (id && !carga.pesagem)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Esta pesagem não existe mais.'}
        />
      </Tela>
    );
  }
  return <FormularioPesagem pesagem={carga.pesagem} animalId={animalId} navigation={navigation} />;
}

function FormularioPesagem({ pesagem, animalId, navigation }) {
  const { user } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario(
    valoresIniciaisPesagem(pesagem, hojeISO()),
  );
  // Toque duplo em Salvar durante a volta da tela não pode criar duas pesagens.
  const enviado = useRef(false);

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarPesagem(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): a tela volta na hora e o item aparece com "⏳ sincronizando".
    const { promessa } = salvar('pesagens', montarPesagem(valores, animalId), user.uid, pesagem?.id);
    promessa.catch((e) => Alert.alert('Não foi possível salvar a pesagem', mensagemErro(e)));
    navigation.goBack();
  }

  function confirmarExclusao() {
    if (enviado.current) return;
    enviado.current = true;
    excluir('pesagens', pesagem.id).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.goBack();
  }

  function aoExcluir() {
    Alert.alert('Excluir pesagem?', 'Este registro será apagado. Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
    ]);
  }

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Pesagem</Eyebrow>
        <CampoData rotulo="Data" valor={valores.data} aoMudar={mudar('data')} erro={erros.data} />
        <Campo
          rotulo="Peso (kg)"
          valor={valores.peso}
          aoMudar={mudar('peso')}
          erro={erros.peso}
          placeholder="Ex.: 32,5"
          keyboardType="decimal-pad"
        />
      </CartaoVidro>

      <Botao titulo="Salvar" icone="checkmark" aoPressionar={aoSalvar} estilo={styles.botao} />
      {pesagem ? (
        <Botao
          titulo="Excluir"
          variante="perigo"
          icone="trash-outline"
          aoPressionar={aoExcluir}
          estilo={styles.botao}
        />
      ) : null}
    </Tela>
  );
}

const styles = StyleSheet.create({
  botao: {
    marginTop: espaco.md,
  },
});
