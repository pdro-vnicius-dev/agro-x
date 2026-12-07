import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import CampoData from '../../components/CampoData';
import Carregando from '../../components/Carregando';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { TIPOS_ATIVIDADE } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { buscarDoc, excluir, salvar } from '../../services/firestore';
import { espaco } from '../../theme';
import { hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import {
  montarAtividade,
  validarAtividade,
  valoresIniciaisAtividade,
} from '../../utils/plantios';
import { temErros } from '../../utils/validacao';

// Registro (sem id) e edição (com id) de atividade de um plantio. Params: { plantioId, id? }.
export default function FormAtividade({ navigation, route }) {
  const { plantioId, id } = route.params;
  const [carga, setCarga] = useState({ pronto: !id, atividade: null, erro: null });

  // Edição: lê a atividade uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('atividades', id)
      .then((atividade) => {
        if (vivo) setCarga({ pronto: true, atividade, erro: null });
      })
      .catch((e) => {
        if (vivo) setCarga({ pronto: true, atividade: null, erro: mensagemErro(e) });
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
  if (carga.erro || (id && !carga.atividade)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Esta atividade não existe mais.'}
        />
      </Tela>
    );
  }
  return (
    <FormularioAtividade atividade={carga.atividade} plantioId={plantioId} navigation={navigation} />
  );
}

function FormularioAtividade({ atividade, plantioId, navigation }) {
  const { user } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario(
    valoresIniciaisAtividade(atividade, hojeISO()),
  );
  // Toque duplo em Salvar durante a volta da tela não pode criar duas atividades.
  const enviado = useRef(false);

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarAtividade(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): a tela volta na hora e o item aparece com "⏳ sincronizando".
    const { promessa } = salvar(
      'atividades',
      montarAtividade(valores, plantioId),
      user.uid,
      atividade?.id,
    );
    promessa.catch((e) => Alert.alert('Não foi possível salvar a atividade', mensagemErro(e)));
    navigation.goBack();
  }

  function confirmarExclusao() {
    if (enviado.current) return;
    enviado.current = true;
    excluir('atividades', atividade.id).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.goBack();
  }

  function aoExcluir() {
    Alert.alert('Excluir atividade?', 'Este registro será apagado. Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
    ]);
  }

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Atividade na roça</Eyebrow>
        <Seletor
          rotulo="Tipo"
          opcoes={TIPOS_ATIVIDADE}
          valor={valores.tipo}
          aoMudar={mudar('tipo')}
          erro={erros.tipo}
        />
        <CampoData
          rotulo="Data"
          valor={valores.data}
          aoMudar={mudar('data')}
          erro={erros.data}
        />
        <Campo
          rotulo="Observações (opcional)"
          valor={valores.obs}
          aoMudar={mudar('obs')}
          placeholder="Ex.: 2 sacos de esterco"
          multiline
        />
      </CartaoVidro>

      <Botao titulo="Salvar" icone="checkmark" aoPressionar={aoSalvar} estilo={styles.botao} />
      {atividade ? (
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
