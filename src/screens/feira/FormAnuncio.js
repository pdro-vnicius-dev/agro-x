import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import Carregando from '../../components/Carregando';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { CATEGORIAS_ANUNCIO } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import useReferenciaPreco from '../../hooks/useReferenciaPreco';
import { buscarDoc, salvar } from '../../services/firestore';
import { cores, espaco, fonte, tamanho } from '../../theme';
import {
  estadoGateWhatsapp,
  montarAnuncio,
  precoParaCentavos,
  validarAnuncio,
  valoresIniciaisAnuncio,
} from '../../utils/anuncios';
import { mensagemErro } from '../../utils/errosFirebase';
import { situacaoTeto, textoTeto } from '../../utils/referenciaPreco';
import { temErros } from '../../utils/validacao';

// Cadastro (sem id) e edição (com id) de anúncio. O título da pilha vem do AppTabs.
export default function FormAnuncio({ navigation, route }) {
  const id = route.params?.id;
  const [carga, setCarga] = useState({ pronto: !id, anuncio: null, erro: null });

  // Edição: lê o anúncio uma vez; o formulário só nasce com os dados salvos.
  useEffect(() => {
    if (!id) return undefined;
    let vivo = true;
    buscarDoc('anuncios', id)
      .then((anuncio) => {
        if (vivo) setCarga({ pronto: true, anuncio, erro: null });
      })
      .catch((e) => {
        if (vivo) setCarga({ pronto: true, anuncio: null, erro: mensagemErro(e) });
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
  if (carga.erro || (id && !carga.anuncio)) {
    return (
      <Tela>
        <Vazio
          icone={carga.erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={carga.erro ?? 'Este anúncio não existe mais.'}
        />
      </Tela>
    );
  }
  // Editar mantém os dados de vendedor gravados: só criar depende do WhatsApp do perfil.
  if (!id) return <PortaWhatsapp navigation={navigation} />;
  return <FormularioAnuncio anuncio={carga.anuncio} navigation={navigation} />;
}

// R18: perfil ainda não lido ≠ perfil sem WhatsApp. Só o segundo bloqueia com o aviso de cadastro.
function PortaWhatsapp({ navigation }) {
  const { perfil, recarregarPerfil } = useAuth();
  const [recarregando, setRecarregando] = useState(false);
  const estado = estadoGateWhatsapp(perfil);

  function tentarDeNovo() {
    setRecarregando(true);
    Promise.resolve(recarregarPerfil())
      .catch(() => {})
      .finally(() => setRecarregando(false));
  }

  if (estado === 'carregando') {
    return (
      <Tela>
        <Vazio
          icone="cloud-offline-outline"
          mensagem="Dados do perfil ainda não carregados."
          acao={{ titulo: recarregando ? 'Carregando...' : 'Tentar de novo', aoPressionar: tentarDeNovo }}
        />
      </Tela>
    );
  }
  if (estado === 'sem-whatsapp') {
    return (
      <Tela>
        <Vazio
          icone="logo-whatsapp"
          mensagem="Cadastre seu WhatsApp no Perfil para anunciar"
          acao={{
            titulo: 'Ir para o Perfil',
            aoPressionar: () => navigation.navigate('InicioTab', { screen: 'Perfil', initial: false }),
          }}
        />
      </Tela>
    );
  }
  return <FormularioAnuncio anuncio={null} navigation={navigation} />;
}

function FormularioAnuncio({ anuncio, navigation }) {
  const { user, perfil } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario(valoresIniciaisAnuncio(anuncio));
  const { produto, tetoCentavos, carregando, erro } = useReferenciaPreco(valores.titulo, valores.categoria);
  // Toque duplo em Salvar durante a volta da tela não pode criar dois anúncios.
  const enviado = useRef(false);

  function aoSalvar() {
    if (enviado.current) return;
    const novosErros = validarAnuncio(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;
    enviado.current = true;

    // Sem await (spec §8.4): a tela volta na hora e o item aparece com "⏳ sincronizando".
    const dados = montarAnuncio(valores, { perfil, editando: Boolean(anuncio) });
    const { promessa } = salvar('anuncios', dados, user.uid, anuncio?.id);
    promessa.catch((e) => Alert.alert('Não foi possível salvar o anúncio', mensagemErro(e)));
    navigation.goBack();
  }

  // Linha informativa: nunca bloqueia o salvar; preço inválido conta como 0 (nunca vermelho).
  function linhaTeto() {
    // Dica só: some enquanto carrega ou se falhar (o cartão do detalhe é que mostra o erro).
    if (!produto || carregando || erro) return null;
    if (tetoCentavos === null) {
      return <Text style={[styles.teto, styles.tetoNeutro]}>Sem preço na pesquisa para {produto.rotulo} ainda.</Text>;
    }
    const teto = textoTeto(tetoCentavos, produto.unidade);
    const { tipo } = situacaoTeto(
      { precoCentavos: precoParaCentavos(valores.preco) ?? 0, unidade: valores.unidade },
      { tetoCentavos, unidadeItem: produto.unidade, mesmaCategoria: produto.mesmaCategoria },
    );
    if (tipo === 'acima') {
      return (
        <Text style={[styles.teto, { color: cores.vermelho }]}>
          Acima do teto da pesquisa ({produto.rotulo}): {teto}
        </Text>
      );
    }
    return (
      <Text style={[styles.teto, { color: cores.textoSecundario }]}>
        Teto da pesquisa ({produto.rotulo}): {teto}
        {tipo === 'unidade-diferente' ? ' · O anúncio usa outra unidade.' : ''}
        {tipo === 'outra-categoria' ? ` · Achado em ${produto.rotuloPesquisa}: confira se é o mesmo produto.` : ''}
      </Text>
    );
  }

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Anúncio</Eyebrow>
        <Campo
          rotulo="Título"
          valor={valores.titulo}
          aoMudar={mudar('titulo')}
          erro={erros.titulo}
          placeholder="Ex.: Feijão de corda novo"
          autoCapitalize="sentences"
        />
        <Seletor
          rotulo="Categoria"
          opcoes={CATEGORIAS_ANUNCIO}
          valor={valores.categoria}
          aoMudar={mudar('categoria')}
        />
        <Campo
          rotulo="Preço em R$ (em branco = A combinar)"
          valor={valores.preco}
          aoMudar={mudar('preco')}
          erro={erros.preco}
          placeholder="Ex.: 12,50"
          keyboardType="decimal-pad"
        />
        {linhaTeto()}
        <Campo
          rotulo="Unidade (opcional)"
          valor={valores.unidade}
          aoMudar={mudar('unidade')}
          placeholder="Ex.: kg, cabeça, saco"
        />
        <Campo
          rotulo="Descrição (opcional)"
          valor={valores.descricao}
          aoMudar={mudar('descricao')}
          placeholder="Conte mais sobre o que você está vendendo"
          multiline
          autoCapitalize="sentences"
        />
        <View style={styles.linhaAtivo}>
          <Text style={styles.rotuloAtivo}>Anúncio ativo (aparece para todos)</Text>
          <Switch
            value={valores.ativo}
            onValueChange={mudar('ativo')}
            trackColor={{ false: cores.trilha, true: cores.verde }}
            thumbColor={cores.branco}
            accessibilityLabel="Anúncio ativo"
          />
        </View>
      </CartaoVidro>

      <Botao titulo="Salvar" icone="checkmark" aoPressionar={aoSalvar} estilo={styles.botao} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  linhaAtivo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: espaco.md,
  },
  rotuloAtivo: {
    flex: 1,
    fontFamily: fonte.medio,
    fontSize: tamanho.normal,
    color: cores.texto,
  },
  teto: {
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
  },
  tetoNeutro: {
    color: cores.textoTerciario,
  },
  botao: {
    marginTop: espaco.md,
  },
});
