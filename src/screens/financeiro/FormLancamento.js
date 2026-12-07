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
import { CATEGORIAS_LANCAMENTO, ORIGENS } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { buscarDoc, excluir, salvar } from '../../services/firestore';
import { espaco } from '../../theme';
import { hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import {
  montarLancamento,
  trocarTipo,
  validarLancamento,
  valoresIniciaisLancamento,
} from '../../utils/lancamentos';
import { temErros } from '../../utils/validacao';

const TIPOS = [
  { valor: 'entrada', rotulo: 'Entrada' },
  { valor: 'saida', rotulo: 'Saída' },
];

// Registro (sem id) e edição (com id) de lançamento. Params: { id?, preenchido? }, onde
// `preenchido` = { tipo, categoria, origem, refId, descricao, data, valorCentavos? } (ex.: venda de animal).
const PRONTO_NOVO = { pronto: true, lancamento: null, erro: null };

export default function FormLancamento({ navigation, route }) {
  const { id, preenchido } = route.params ?? {};
  // A carga guarda de qual id ela é: o React Navigation reaproveita a rota em foco e troca os
  // params (ex.: edição de L aberta e chega uma venda { preenchido } sem id). Sem id, o
  // formulário é sempre o "novo" (carga vazia) e nunca o lançamento carregado antes.
  const [lida, setLida] = useState({ id: null, pronto: false, lancamento: null, erro: null });
  const carga = !id ? PRONTO_NOVO : lida.id === id ? lida : { pronto: false };

  // Edição: lê o lançamento uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('lancamentos', id)
      .then((lancamento) => {
        if (vivo) setLida({ id, pronto: true, lancamento, erro: null });
      })
      .catch((e) => {
        if (vivo) setLida({ id, pronto: true, lancamento: null, erro: mensagemErro(e) });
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
  if (carga.erro || (id && !carga.lancamento)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Este lançamento não existe mais.'}
        />
      </Tela>
    );
  }
  return (
    <FormularioLancamento
      key={id ?? 'novo'}
      lancamento={carga.lancamento}
      preenchido={preenchido}
      navigation={navigation}
    />
  );
}

function FormularioLancamento({ lancamento, preenchido, navigation }) {
  const { user } = useAuth();
  const { valores, erros, setErros, mudar, definir } = useFormulario(
    valoresIniciaisLancamento(lancamento, preenchido, hojeISO()),
  );
  // Toque duplo em Salvar durante a volta da tela não pode criar dois lançamentos.
  const enviado = useRef(false);

  // `preenchido` entra uma vez só: o formulário já nasce com ele; se um novo chegar depois (outra
  // venda), ele substitui uma única vez. Re-renders com o mesmo objeto não apagam o que foi digitado.
  const aplicado = useRef(preenchido);
  useEffect(() => {
    if (lancamento || !preenchido || preenchido === aplicado.current) return;
    aplicado.current = preenchido;
    definir(valoresIniciaisLancamento(null, preenchido, hojeISO()));
  }, [lancamento, preenchido, definir]);

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarLancamento(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): a tela volta na hora e o item aparece com "⏳ sincronizando".
    const { promessa } = salvar('lancamentos', montarLancamento(valores), user.uid, lancamento?.id);
    promessa.catch((e) => Alert.alert('Não foi possível salvar o lançamento', mensagemErro(e)));
    navigation.goBack();
  }

  function confirmarExclusao() {
    if (enviado.current) return;
    enviado.current = true;
    excluir('lancamentos', lancamento.id).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.goBack();
  }

  function aoExcluir() {
    Alert.alert('Excluir lançamento?', 'Este registro será apagado. Não dá para desfazer.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
    ]);
  }

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Lançamento</Eyebrow>
        <Seletor
          rotulo="Tipo"
          opcoes={TIPOS}
          valor={valores.tipo}
          aoMudar={(tipo) => definir((atuais) => trocarTipo(atuais, tipo))}
        />
        <Campo
          rotulo="Valor (R$)"
          valor={valores.valor}
          aoMudar={mudar('valor')}
          erro={erros.valor}
          placeholder="Ex.: 1.234,56"
          keyboardType="decimal-pad"
        />
        <Seletor
          rotulo="Categoria"
          opcoes={CATEGORIAS_LANCAMENTO[valores.tipo]}
          valor={valores.categoria}
          aoMudar={mudar('categoria')}
          erro={erros.categoria}
        />
        <CampoData rotulo="Data" valor={valores.data} aoMudar={mudar('data')} erro={erros.data} />
        <Seletor rotulo="Origem" opcoes={ORIGENS} valor={valores.origem} aoMudar={mudar('origem')} />
        <Campo
          rotulo="Descrição (opcional)"
          valor={valores.descricao}
          aoMudar={mudar('descricao')}
          placeholder="Ex.: Venda do animal 12"
        />
      </CartaoVidro>

      <Botao titulo="Salvar" icone="checkmark" aoPressionar={aoSalvar} estilo={styles.botao} />
      {lancamento ? (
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
