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
import { STATUS_PLANTIO } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { buscarDoc, salvar } from '../../services/firestore';
import { espaco } from '../../theme';
import { hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import {
  CULTURAS_SUGERIDAS,
  montarPlantio,
  validarPlantio,
  valoresIniciaisPlantio,
} from '../../utils/plantios';
import { temErros } from '../../utils/validacao';

// Cadastro (sem id) e edição (com id) de plantio. O título da pilha vem do AppTabs.
export default function FormPlantio({ navigation, route }) {
  const id = route.params?.id;
  const [carga, setCarga] = useState({ pronto: !id, plantio: null, erro: null });

  // Edição: lê o plantio uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('plantios', id)
      .then((plantio) => {
        if (vivo) setCarga({ pronto: true, plantio, erro: null });
      })
      .catch((e) => {
        if (vivo) setCarga({ pronto: true, plantio: null, erro: mensagemErro(e) });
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
  if (carga.erro || (id && !carga.plantio)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Este plantio não existe mais.'}
        />
      </Tela>
    );
  }
  return <FormularioPlantio plantio={carga.plantio} navigation={navigation} />;
}

function FormularioPlantio({ plantio, navigation }) {
  const { user } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario(
    valoresIniciaisPlantio(plantio, hojeISO()),
  );
  // Toque duplo em Salvar durante a volta da tela não pode criar dois plantios.
  const enviado = useRef(false);

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarPlantio(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): a tela volta na hora e o item aparece com "⏳ sincronizando".
    const { promessa } = salvar('plantios', montarPlantio(valores), user.uid, plantio?.id);
    promessa.catch((e) => Alert.alert('Não foi possível salvar o plantio', mensagemErro(e)));
    navigation.goBack();
  }

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Plantio</Eyebrow>
        <Seletor
          rotulo="Sugestões de cultura"
          opcoes={CULTURAS_SUGERIDAS}
          valor={valores.cultura.trim()}
          aoMudar={mudar('cultura')}
        />
        <Campo
          rotulo="Cultura"
          valor={valores.cultura}
          aoMudar={mudar('cultura')}
          erro={erros.cultura}
          placeholder="Toque numa sugestão ou digite outra"
          autoCapitalize="sentences"
        />
        <Campo
          rotulo="Área em hectares (opcional)"
          valor={valores.areaHa}
          aoMudar={mudar('areaHa')}
          erro={erros.areaHa}
          placeholder="Ex.: 1,5"
          keyboardType="decimal-pad"
        />
        <Campo
          rotulo="Local (opcional)"
          valor={valores.local}
          aoMudar={mudar('local')}
          placeholder="Ex.: Roçado de baixo"
          autoCapitalize="sentences"
        />
        <CampoData
          rotulo="Data de plantio"
          valor={valores.dataPlantio}
          aoMudar={mudar('dataPlantio')}
          erro={erros.dataPlantio}
        />
        <CampoData
          rotulo="Previsão de colheita (opcional)"
          valor={valores.previsaoColheita}
          aoMudar={mudar('previsaoColheita')}
          opcional
        />
        <Seletor
          rotulo="Situação"
          opcoes={STATUS_PLANTIO}
          valor={valores.status}
          aoMudar={mudar('status')}
        />
      </CartaoVidro>

      <Botao titulo="Salvar" icone="checkmark" aoPressionar={aoSalvar} estilo={styles.botao} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  botao: {
    marginTop: espaco.md,
  },
});
