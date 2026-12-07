import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import CampoData from '../../components/CampoData';
import Carregando from '../../components/Carregando';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { TIPOS_MANEJO } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { buscarDoc, excluir, salvar } from '../../services/firestore';
import { espaco, tipografia } from '../../theme';
import { hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import { montarManejo, validarManejo, valoresIniciaisManejo } from '../../utils/manejos';
import { temErros } from '../../utils/validacao';

// Registro (sem id) e edição (com id) de manejo sanitário de um animal. Params: { animalId, id? }.
export default function FormManejo({ navigation, route }) {
  const { animalId, id } = route.params;
  const [carga, setCarga] = useState({ pronto: !id, manejo: null, erro: null });

  // Edição: lê o manejo uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('manejos', id)
      .then((manejo) => {
        if (vivo) setCarga({ pronto: true, manejo, erro: null });
      })
      .catch((e) => {
        if (vivo) setCarga({ pronto: true, manejo: null, erro: mensagemErro(e) });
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
  if (carga.erro || (id && !carga.manejo)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Este manejo não existe mais.'}
        />
      </Tela>
    );
  }
  return <FormularioManejo manejo={carga.manejo} animalId={animalId} navigation={navigation} />;
}

function FormularioManejo({ manejo, animalId, navigation }) {
  const { user } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario(
    valoresIniciaisManejo(manejo, hojeISO()),
  );
  // Toque duplo em Salvar durante a volta da tela não pode criar dois manejos.
  const enviado = useRef(false);

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarManejo(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): a tela volta na hora e o item aparece com "⏳ sincronizando".
    const { promessa } = salvar('manejos', montarManejo(valores, animalId), user.uid, manejo?.id);
    promessa.catch((e) => Alert.alert('Não foi possível salvar o manejo', mensagemErro(e)));
    navigation.goBack();
  }

  function confirmarExclusao() {
    if (enviado.current) return;
    enviado.current = true;
    excluir('manejos', manejo.id).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.goBack();
  }

  function aoExcluir() {
    Alert.alert('Excluir manejo?', 'Este registro será apagado. Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
    ]);
  }

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Manejo sanitário</Eyebrow>
        <Seletor
          rotulo="Tipo"
          opcoes={TIPOS_MANEJO}
          valor={valores.tipo}
          aoMudar={mudar('tipo')}
          erro={erros.tipo}
        />
        <Campo
          rotulo="Produto"
          valor={valores.produto}
          aoMudar={mudar('produto')}
          erro={erros.produto}
          placeholder="Ex.: Raiva, Ivermectina"
          autoCapitalize="sentences"
        />
        <CampoData
          rotulo="Data"
          valor={valores.data}
          aoMudar={mudar('data')}
          erro={erros.data}
        />
        <CampoData
          rotulo="Próxima data (opcional)"
          valor={valores.proximaData}
          aoMudar={mudar('proximaData')}
          opcional
        />
        <Text style={[tipografia.apoio, styles.ajuda]}>Deixe em branco se esta foi a última dose</Text>
      </CartaoVidro>

      <Botao titulo="Salvar" icone="checkmark" aoPressionar={aoSalvar} estilo={styles.botao} />
      {manejo ? (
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
  // Fica colado ao campo de data e devolve a folga que o grupo dele já reservaria.
  ajuda: {
    marginTop: -espaco.sm,
  },
  botao: {
    marginTop: espaco.md,
  },
});
