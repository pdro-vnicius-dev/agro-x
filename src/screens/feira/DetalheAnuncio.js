import { Alert, Linking, StyleSheet, Text, View } from 'react-native';

import BadgeStatus from '../../components/BadgeStatus';
import Botao from '../../components/Botao';
import Carregando from '../../components/Carregando';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { CATEGORIAS_ANUNCIO } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumento } from '../../hooks/useColecao';
import useReferenciaPreco from '../../hooks/useReferenciaPreco';
import { excluir } from '../../services/firestore';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { rotuloDe } from '../../utils/animais';
import { mensagemWhatsapp, rotuloPreco } from '../../utils/anuncios';
import { mensagemErro } from '../../utils/errosFirebase';
import { linkWhatsapp } from '../../utils/whatsapp';
import CartaoReferencia from './CartaoReferencia';

export default function DetalheAnuncio({ navigation, route }) {
  const { id } = route.params;
  const { user } = useAuth();
  const { dado: anuncio, carregando, erro } = useDocumento('anuncios', id);
  const referencia = useReferenciaPreco(anuncio?.titulo ?? '', anuncio?.categoria ?? null);

  if (carregando) {
    return (
      <Tela rolavel={false}>
        <Carregando />
      </Tela>
    );
  }
  if (erro || !anuncio) {
    return (
      <Tela>
        <Vazio
          icone={erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={erro ?? 'Este anúncio não existe mais.'}
        />
      </Tela>
    );
  }

  const meu = anuncio.uid === user?.uid;

  function chamarNoWhatsapp() {
    // Sem consulta prévia (no Android 11+ ela devolveria false à toa).
    // Se não houver app para abrir, openURL rejeita e avisamos.
    Linking.openURL(linkWhatsapp(anuncio.whatsapp, mensagemWhatsapp(anuncio.titulo))).catch(() =>
      Alert.alert(
        'Não foi possível abrir o WhatsApp',
        'Confira se o WhatsApp está instalado neste aparelho e tente de novo.',
      ),
    );
  }

  function confirmarExclusao() {
    // Sem await: volta para a Feira na hora; o anúncio some assim que a exclusão é registrada.
    excluir('anuncios', id).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.popTo('Feira');
  }

  function aoExcluir() {
    Alert.alert('Excluir anúncio?', `"${anuncio.titulo}" será apagado. Não dá para desfazer.`, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
    ]);
  }

  return (
    <Tela>
      <CartaoVidro>
        <View style={styles.identificacao}>
          <Eyebrow>{rotuloDe(CATEGORIAS_ANUNCIO, anuncio.categoria)}</Eyebrow>
          <Text style={tipografia.titulo} numberOfLines={3}>
            {anuncio.titulo}
          </Text>
          <Text style={styles.preco}>{rotuloPreco(anuncio.precoCentavos, anuncio.unidade)}</Text>
          {anuncio.ativo ? null : <BadgeStatus texto="Inativo" cor={cores.textoTerciario} />}
        </View>
        {anuncio.pendente ? <Text style={styles.pendente}>⏳ sincronizando</Text> : null}

        <View style={styles.dados}>
          <Linha rotulo="Vendedor" valor={anuncio.nomeVendedor} />
          <Linha rotulo="Município" valor={anuncio.municipio} />
        </View>
        {anuncio.descricao ? <Text style={styles.descricao}>{anuncio.descricao}</Text> : null}
      </CartaoVidro>

      <CartaoReferencia
        referencia={referencia}
        precoAnuncio={{ precoCentavos: anuncio.precoCentavos, unidade: anuncio.unidade }}
        aoAbrir={() =>
          navigation.navigate('DetalhePreco', {
            pesquisa: referencia.produto.pesquisa,
            item: referencia.produto.item,
          })
        }
      />

      {meu ? (
        <View style={styles.acoes}>
          <Botao
            titulo="Editar"
            variante="secundario"
            icone="create-outline"
            aoPressionar={() => navigation.navigate('FormAnuncio', { id })}
            estilo={styles.acao}
          />
          <Botao
            titulo="Excluir"
            variante="perigo"
            icone="trash-outline"
            aoPressionar={aoExcluir}
            estilo={styles.acao}
          />
        </View>
      ) : (
        <Botao
          titulo="Chamar no WhatsApp"
          icone="logo-whatsapp"
          aoPressionar={chamarNoWhatsapp}
          estilo={styles.whatsapp}
        />
      )}
    </Tela>
  );
}

function Linha({ rotulo, valor }) {
  return (
    <View style={styles.linha}>
      <Text style={styles.rotulo}>{rotulo}</Text>
      <Text style={[styles.valor, !valor && styles.semValor]}>{valor || 'Não informado'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  identificacao: {
    gap: espaco.xs,
  },
  preco: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
    color: cores.verde,
  },
  pendente: {
    marginTop: espaco.sm,
    fontFamily: fonte.medio,
    fontSize: tamanho.eyebrow,
    color: cores.textoTerciario,
  },
  dados: {
    marginTop: espaco.md,
  },
  linha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: espaco.md,
    paddingVertical: espaco.sm + espaco.xs,
    borderBottomWidth: 1,
    borderBottomColor: cores.divisor,
  },
  rotulo: {
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
  valor: {
    flexShrink: 1,
    textAlign: 'right',
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.texto,
  },
  semValor: {
    color: cores.textoTerciario,
  },
  descricao: {
    marginTop: espaco.md,
    fontFamily: fonte.regular,
    fontSize: tamanho.normal,
    lineHeight: 22,
    color: cores.texto,
  },
  whatsapp: {
    marginTop: espaco.md,
  },
  acoes: {
    flexDirection: 'row',
    gap: espaco.sm + espaco.xs,
    marginTop: espaco.md,
  },
  acao: {
    flex: 1,
  },
});
