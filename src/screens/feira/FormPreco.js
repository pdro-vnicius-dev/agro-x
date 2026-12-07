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
import { PESQUISAS_PRECO } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { buscarDoc, excluir, salvar } from '../../services/firestore';
import { cores, espaco, fonte, tamanho } from '../../theme';
import { hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import {
  itemDe,
  montarPreco,
  pesquisaDe,
  validarPreco,
  valoresIniciaisPreco,
} from '../../utils/precos';
import { temErros } from '../../utils/validacao';

// Registro (sem id) e edição (com id) de preço. Params: { pesquisa?, item? } ou { id }.
// O título da pilha vem do AppTabs.
export default function FormPreco({ navigation, route }) {
  const { id, pesquisa, item } = route.params ?? {};
  const { user } = useAuth();
  const [carga, setCarga] = useState({ pronto: !id, registro: null, erro: null });

  // Edição: lê o registro uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('precos', id)
      .then((registro) => {
        if (vivo) setCarga({ pronto: true, registro, erro: null });
      })
      .catch((e) => {
        if (vivo) setCarga({ pronto: true, registro: null, erro: mensagemErro(e) });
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
  if (carga.erro || (id && !carga.registro)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Este registro não existe mais.'}
        />
      </Tela>
    );
  }
  if (carga.registro && carga.registro.uid !== user?.uid) {
    return (
      <Tela>
        <Vazio icone="lock-closed-outline" mensagem="Só quem registrou pode editar este preço." />
      </Tela>
    );
  }
  return (
    <FormularioPreco registro={carga.registro} pesquisa={pesquisa} item={item} navigation={navigation} />
  );
}

function FormularioPreco({ registro, pesquisa, item, navigation }) {
  const { user, perfil } = useAuth();
  const editando = Boolean(registro);
  const { valores, erros, setErros, mudar, definir } = useFormulario(
    valoresIniciaisPreco(registro, {
      pesquisa: pesquisa ?? PESQUISAS_PRECO[0].valor,
      item: item ?? '',
      hoje: hojeISO(),
    }),
  );
  // Toque duplo em Salvar/Excluir durante a volta da tela não pode duplicar a operação.
  const enviado = useRef(false);

  const pesquisaAtual = pesquisaDe(valores.pesquisa);
  const itemAtual = itemDe(valores.pesquisa, valores.item);
  const unidade = editando ? registro.unidade : itemAtual?.unidade;
  const rotuloPreco = unidade ? `Preço por ${unidade} (R$)` : 'Preço (R$)';

  function trocarPesquisa(valor) {
    definir((atuais) => ({ ...atuais, pesquisa: valor, item: '' }));
    setErros((atuais) => ({ ...atuais, pesquisa: null, item: null }));
  }

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarPreco(valores, hojeISO());
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): a tela volta na hora e o item aparece com "⏳ sincronizando".
    const dados = montarPreco(valores, { perfil, editando });
    const { promessa } = salvar('precos', dados, user.uid, registro?.id);
    promessa.catch((e) => Alert.alert('Não foi possível salvar o preço', mensagemErro(e)));
    navigation.goBack();
  }

  function confirmarExclusao() {
    if (enviado.current) return;
    enviado.current = true;
    excluir('precos', registro.id).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.goBack();
  }

  function aoExcluir() {
    Alert.alert('Excluir preço?', 'Este registro será apagado. Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
    ]);
  }

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Preço</Eyebrow>
        {editando ? (
          <>
            <Text style={styles.textoFixo}>{pesquisaAtual?.rotulo ?? valores.pesquisa}</Text>
            <Text style={styles.textoFixo}>{itemAtual?.rotulo ?? valores.item}</Text>
          </>
        ) : (
          <>
            <Seletor
              rotulo="Pesquisa"
              opcoes={PESQUISAS_PRECO}
              valor={valores.pesquisa}
              aoMudar={trocarPesquisa}
              erro={erros.pesquisa}
            />
            <Seletor
              rotulo="Item"
              opcoes={pesquisaAtual?.itens ?? []}
              valor={valores.item}
              aoMudar={mudar('item')}
              erro={erros.item}
            />
          </>
        )}
        <Campo
          rotulo={rotuloPreco}
          valor={valores.preco}
          aoMudar={mudar('preco')}
          erro={erros.preco}
          placeholder="Ex.: 1.500"
          keyboardType="decimal-pad"
        />
        <CampoData
          rotulo="Data em que viu o preço"
          valor={valores.data}
          aoMudar={mudar('data')}
          erro={erros.data}
        />
        <Campo
          rotulo="Local (opcional)"
          valor={valores.local}
          aoMudar={mudar('local')}
          placeholder="Ex.: Feira de Caruaru"
          autoCapitalize="sentences"
        />
      </CartaoVidro>

      <Botao titulo="Salvar" icone="checkmark" aoPressionar={aoSalvar} estilo={styles.botao} />
      {editando ? (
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
  textoFixo: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
    color: cores.texto,
    marginBottom: espaco.sm,
  },
  botao: {
    marginTop: espaco.md,
  },
});
