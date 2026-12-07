import { useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';

import BadgeStatus from '../../components/BadgeStatus';
import BotaoFlutuante, { TAMANHO_BOTAO_FLUTUANTE } from '../../components/BotaoFlutuante';
import Campo from '../../components/Campo';
import CartaoItem from '../../components/CartaoItem';
import Carregando from '../../components/Carregando';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { useAuth } from '../../contexts/AuthContext';
import useColecao from '../../hooks/useColecao';
import useReferenciaPreco from '../../hooks/useReferenciaPreco';
import { cores, espaco } from '../../theme';
import { TODAS } from '../../utils/animais';
import {
  ABA_MEUS,
  ABA_TODOS,
  ABAS_FEIRA,
  FILTROS_CATEGORIA,
  filtrarAnuncios,
  subtituloAnuncio,
} from '../../utils/anuncios';
import { textoVariacao } from '../../utils/precos';
import { textoTeto } from '../../utils/referenciaPreco';
import PesquisaPrecos from './PesquisaPrecos';

const MODO_ANUNCIOS = 'anuncios';
const MODO_PRECOS = 'precos';
const MODOS_FEIRA = [
  { valor: MODO_ANUNCIOS, rotulo: 'Anúncios' },
  { valor: MODO_PRECOS, rotulo: 'Preços' },
];

// Feira: "Todos" lê a vitrine pública (só orderBy + limit, sem where: não pede índice composto;
// o filtro `ativo` é feito no app). "Meus" lê só os anúncios do usuário, inclusive os inativos.
// Só a aba aberta mantém listener.
export default function Feira({ navigation }) {
  const { user } = useAuth();
  const [modo, setModo] = useState(MODO_ANUNCIOS);
  const [pesquisa, setPesquisa] = useState('animais');
  const [aba, setAba] = useState(ABA_TODOS);
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState(TODAS);

  const todos = useColecao('anuncios', {
    publica: true,
    ordenarPor: ['criadoEm', 'desc'],
    limite: 50,
    ativo: modo === MODO_ANUNCIOS && aba === ABA_TODOS,
  });
  const meus = useColecao('anuncios', { ativo: modo === MODO_ANUNCIOS && aba === ABA_MEUS });
  const { itens, carregando, erro } = aba === ABA_TODOS ? todos : meus;

  const visiveis = useMemo(
    () => filtrarAnuncios(itens, { aba, uid: user?.uid, busca, categoria }),
    [itens, aba, user?.uid, busca, categoria],
  );

  const referencia = useReferenciaPreco(modo === MODO_ANUNCIOS ? busca : '', categoria);

  const novoAnuncio = () => navigation.navigate('FormAnuncio');
  const novoPreco = () => navigation.navigate('FormPreco', { pesquisa });
  const precos = modo === MODO_PRECOS;

  function vazioDaAba() {
    if (itens.length > 0) {
      return <Vazio icone="search-outline" mensagem="Nenhum anúncio encontrado com esses filtros." />;
    }
    if (aba === ABA_MEUS) {
      return (
        <Vazio
          icone="storefront-outline"
          mensagem="Você ainda não tem anúncios. Anuncie sua produção para os vizinhos."
          acao={{ titulo: 'Criar anúncio', aoPressionar: novoAnuncio }}
        />
      );
    }
    return (
      <Vazio
        icone="storefront-outline"
        mensagem="Nenhum anúncio na Feira ainda. Seja o primeiro a anunciar."
        acao={{ titulo: 'Criar anúncio', aoPressionar: novoAnuncio }}
      />
    );
  }

  function cartaoReferencia() {
    const { produto, resumo, carregando: carregandoRef, erro: erroRef } = referencia;
    if (!produto) return null;
    let subtitulo;
    if (carregandoRef) subtitulo = 'Carregando…';
    else if (erroRef) subtitulo = erroRef;
    else if (resumo?.mediaCentavos == null) subtitulo = 'Sem preço na pesquisa ainda';
    else subtitulo = `Teto ${textoTeto(resumo.mediaCentavos, produto.unidade)} · ${textoVariacao(resumo.variacao)}`;
    return (
      <CartaoItem
        titulo={`Referência da pesquisa · ${produto.rotulo}`}
        subtitulo={subtitulo}
        aoPressionar={() =>
          navigation.navigate('DetalhePreco', { pesquisa: produto.pesquisa, item: produto.item })
        }
      />
    );
  }

  function lista() {
    if (carregando) return <Carregando />;
    if (erro) return <Vazio icone="cloud-offline-outline" mensagem={erro} />;
    return (
      <FlatList
        data={visiveis}
        keyExtractor={(anuncio) => anuncio.id}
        renderItem={({ item }) => (
          <CartaoItem
            titulo={item.titulo}
            subtitulo={subtituloAnuncio(item)}
            pendente={item.pendente}
            direita={
              item.ativo ? null : (
                <View>
                  <BadgeStatus texto="Inativo" cor={cores.textoTerciario} />
                </View>
              )
            }
            aoPressionar={() => navigation.navigate('DetalheAnuncio', { id: item.id })}
          />
        )}
        ListEmptyComponent={vazioDaAba()}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      />
    );
  }

  // Cabeçalho fora da FlatList: a lista troca por Carregando/Vazio sem perder a aba nem a busca.
  return (
    <View style={styles.raiz}>
      <Tela rolavel={false}>
        <Seletor opcoes={MODOS_FEIRA} valor={modo} aoMudar={setModo} />
        {precos ? (
          <PesquisaPrecos
            navigation={navigation}
            pesquisa={pesquisa}
            aoMudarPesquisa={setPesquisa}
            ativo={precos}
          />
        ) : (
          <>
            <Seletor opcoes={ABAS_FEIRA} valor={aba} aoMudar={setAba} />
            <Campo
              valor={busca}
              aoMudar={setBusca}
              placeholder="Buscar por título"
              accessibilityLabel="Buscar por título"
              autoCorrect={false}
              returnKeyType="search"
            />
            <Seletor
              rotulo="Categoria"
              opcoes={FILTROS_CATEGORIA}
              valor={categoria}
              aoMudar={setCategoria}
            />
            {cartaoReferencia()}
            {lista()}
          </>
        )}
      </Tela>
      <BotaoFlutuante
        rotulo={precos ? 'Registrar preço' : 'Criar anúncio'}
        aoPressionar={precos ? novoPreco : novoAnuncio}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
  // Espaço no fim para o último anúncio não ficar embaixo do "+".
  lista: {
    flexGrow: 1,
    paddingBottom: TAMANHO_BOTAO_FLUTUANTE + espaco.md,
  },
});
