import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import CampoData from '../../components/CampoData';
import Carregando from '../../components/Carregando';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { ESPECIES, SEXOS, STATUS_ANIMAL } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { buscarDoc, salvar, salvarComId } from '../../services/firestore';
import { escolherFotoAnimal } from '../../services/fotos';
import { espaco, tipografia } from '../../theme';
import { montarAnimal, validarAnimal, valoresIniciaisAnimal } from '../../utils/animais';
import { mensagemErro } from '../../utils/errosFirebase';
import { temErros } from '../../utils/validacao';
import MiniaturaAnimal from './MiniaturaAnimal';

// Cadastro (sem id) e edição (com id) de animal. O título da pilha vem do AppTabs.
export default function FormAnimal({ navigation, route }) {
  const id = route.params?.id;
  const [carga, setCarga] = useState({ pronto: !id, animal: null, erro: null });

  // Edição: lê o animal uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('animais', id)
      .then((animal) => {
        if (vivo) setCarga({ pronto: true, animal, erro: null });
      })
      .catch((e) => {
        if (vivo) setCarga({ pronto: true, animal: null, erro: mensagemErro(e) });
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
  if (carga.erro || (id && !carga.animal)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Este animal não existe mais.'}
        />
      </Tela>
    );
  }
  return <FormularioAnimal animal={carga.animal} navigation={navigation} />;
}

// Foto que não gravou: o animal fica sem foto (temFoto false) e a pessoa é avisada. Se ele já
// tinha foto, a antiga continua em fotosAnimais e temFoto segue true (senão a foto ficaria órfã).
function gravarFoto(animalId, base64, uid, jaTinhaFoto) {
  salvarComId('fotosAnimais', animalId, { base64 }, uid).catch((e) => {
    if (!jaTinhaFoto) {
      salvar('animais', { temFoto: false }, uid, animalId).promessa.catch(() => {});
    }
    Alert.alert('Foto não salva', `O animal foi salvo sem a foto nova. ${mensagemErro(e)}`);
  });
}

function FormularioAnimal({ animal, navigation }) {
  const { user } = useAuth();
  const edicao = Boolean(animal);
  const jaTemFoto = animal?.temFoto === true;
  const { valores, erros, setErros, mudar } = useFormulario(valoresIniciaisAnimal(animal));
  const [foto, setFoto] = useState(null); // base64 da foto nova escolhida
  const [processandoFoto, setProcessandoFoto] = useState(false);
  // Toque duplo em Salvar durante a volta da tela não pode criar dois animais.
  const enviado = useRef(false);

  async function aoEscolherFoto() {
    setProcessandoFoto(true);
    try {
      const base64 = await escolherFotoAnimal();
      if (base64) setFoto(base64);
    } catch (e) {
      Alert.alert('Não foi possível usar a foto', mensagemErro(e));
    } finally {
      setProcessandoFoto(false);
    }
  }

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarAnimal(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): o id nasce no aparelho, a tela volta na hora e o item aparece
    // com "⏳ sincronizando" até o servidor confirmar.
    const dados = montarAnimal(valores, { edicao, fotoNova: Boolean(foto) });
    const { id, promessa } = salvar('animais', dados, user.uid, animal?.id);
    promessa.catch((e) => Alert.alert('Não foi possível salvar o animal', mensagemErro(e)));
    if (foto) gravarFoto(id, foto, user.uid, jaTemFoto);
    navigation.goBack();
  }

  let textoFoto = 'Opcional. Uma foto ajuda a reconhecer o animal.';
  if (foto) textoFoto = 'Foto escolhida. Ela é salva junto com o animal.';
  else if (jaTemFoto) textoFoto = 'Este animal já tem foto. Escolha outra para trocar.';

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Foto</Eyebrow>
        <View style={styles.foto}>
          <MiniaturaAnimal base64={foto} />
          <View style={styles.textosFoto}>
            <Text style={tipografia.apoio}>{textoFoto}</Text>
            <Botao
              titulo={foto || jaTemFoto ? 'Trocar foto' : 'Escolher foto'}
              variante="secundario"
              icone="image-outline"
              carregando={processandoFoto}
              aoPressionar={aoEscolherFoto}
            />
          </View>
        </View>

        <Eyebrow>Ficha do animal</Eyebrow>
        <View style={styles.campos}>
          <Campo
            rotulo="Brinco"
            valor={valores.brinco}
            aoMudar={mudar('brinco')}
            erro={erros.brinco}
            placeholder="Ex.: 012"
            autoCapitalize="characters"
            autoCorrect={false}
          />
          <Campo
            rotulo="Nome (opcional)"
            valor={valores.nome}
            aoMudar={mudar('nome')}
            placeholder="Ex.: Mimosa"
            autoCapitalize="words"
          />
          <Seletor
            rotulo="Espécie"
            opcoes={ESPECIES}
            valor={valores.especie}
            aoMudar={mudar('especie')}
          />
          <Campo
            rotulo="Raça (opcional)"
            valor={valores.raca}
            aoMudar={mudar('raca')}
            placeholder="Ex.: Saanen, Santa Inês"
            autoCapitalize="words"
          />
          <Seletor
            rotulo="Sexo"
            opcoes={SEXOS}
            valor={valores.sexo}
            aoMudar={mudar('sexo')}
            erro={erros.sexo}
          />
          <CampoData
            rotulo="Nascimento (opcional)"
            valor={valores.nascimento}
            aoMudar={mudar('nascimento')}
            opcional
          />
          <Seletor
            rotulo="Situação"
            opcoes={STATUS_ANIMAL}
            valor={valores.status}
            aoMudar={mudar('status')}
          />
          {valores.sexo === 'femea' ? (
            <CampoData
              rotulo="Previsão de parto (opcional)"
              valor={valores.previsaoParto}
              aoMudar={mudar('previsaoParto')}
              opcional
            />
          ) : null}
          <Campo
            rotulo="Observações (opcional)"
            valor={valores.obs}
            aoMudar={mudar('obs')}
            placeholder="Ex.: mansa, boa de leite"
            multiline
          />
        </View>
      </CartaoVidro>

      <Botao
        titulo="Salvar"
        icone="checkmark"
        desabilitado={processandoFoto}
        aoPressionar={aoSalvar}
        estilo={styles.salvar}
      />
    </Tela>
  );
}

const styles = StyleSheet.create({
  foto: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
    marginTop: espaco.sm,
    marginBottom: espaco.lg,
  },
  textosFoto: {
    flex: 1,
    gap: espaco.sm,
  },
  campos: {
    marginTop: espaco.sm,
  },
  salvar: {
    marginTop: espaco.md,
  },
});
