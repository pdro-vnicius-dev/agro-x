import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import CardResumo from '../../components/CardResumo';
import CartaoItem from '../../components/CartaoItem';
import CartaoVidro from '../../components/CartaoVidro';
import Carregando from '../../components/Carregando';
import Eyebrow from '../../components/Eyebrow';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { useAuth } from '../../contexts/AuthContext';
import useColecao from '../../hooks/useColecao';
import { cores, espaco, tipografia } from '../../theme';
import { formatarData, hojeISO } from '../../utils/datas';
import { formatarMoeda } from '../../utils/moeda';
import { montarPainel } from '../../utils/painelResumo';

// Painel inicial: saudação, cards de resumo e lista de doses (atrasadas e dos próximos 7 dias).
// Logo e botão de Perfil ficam no cabeçalho (AppTabs → InicioStack).
// Vermelho só no que está atrasado (e saldo negativo); "próximos 7 dias" fica neutro.
export default function Painel({ navigation }) {
  const { perfil } = useAuth();
  const animais = useColecao('animais');
  const manejos = useColecao('manejos');
  const plantios = useColecao('plantios');
  const lancamentos = useColecao('lancamentos');

  const carregando = animais.carregando || manejos.carregando || plantios.carregando || lancamentos.carregando;
  const erro = animais.erro || manejos.erro || plantios.erro || lancamentos.erro;

  const painel = useMemo(
    () =>
      montarPainel({
        animais: animais.itens,
        manejos: manejos.itens,
        plantios: plantios.itens,
        lancamentos: lancamentos.itens,
        hoje: hojeISO(),
      }),
    [animais.itens, manejos.itens, plantios.itens, lancamentos.itens],
  );

  const saudacao = perfil?.nome ? `Olá, ${perfil.nome}` : 'Olá!';
  const local = [perfil?.propriedade, perfil?.municipio].filter(Boolean).join(' · ');

  const irParaAba = (aba) => () => navigation.navigate(aba);
  // initial: false mantém a lista de animais por baixo: voltar leva à lista.
  const abrirAnimal = (id) =>
    navigation.navigate('RebanhoTab', { screen: 'DetalheAnimal', params: { id }, initial: false });

  function conteudo() {
    if (carregando) return <Carregando />;
    if (erro) return <Vazio icone="cloud-offline-outline" mensagem={erro} />;

    const nAtrasados = painel.atrasados.length;
    const nProximos = painel.proximos.length;
    const saldoNegativo = painel.saldoMes < 0;

    return (
      <>
        <CardResumo
          titulo="Animais ativos"
          valor={`${painel.animais.total}`}
          icone="paw-outline"
          aoPressionar={irParaAba('RebanhoTab')}
        />
        {painel.animais.subtitulo ? <Text style={styles.subtituloCard}>{painel.animais.subtitulo}</Text> : null}
        <CardResumo
          titulo="Doses atrasadas"
          valor={`${nAtrasados}`}
          icone="alert-circle-outline"
          cor={nAtrasados > 0 ? cores.vermelho : cores.textoSecundario}
          corValor={nAtrasados > 0 ? cores.vermelho : cores.texto}
        />
        <CardResumo
          titulo="Próximos 7 dias"
          valor={`${nProximos}`}
          icone="time-outline"
          cor={cores.textoSecundario}
        />
        <CardResumo
          titulo="Partos em 30 dias"
          valor={`${painel.partos}`}
          icone="heart-outline"
          aoPressionar={irParaAba('RebanhoTab')}
        />
        <CardResumo
          titulo="Colheitas em 30 dias"
          valor={`${painel.colheitas}`}
          icone="leaf-outline"
          aoPressionar={irParaAba('RocaTab')}
        />
        <CardResumo
          titulo="Saldo do mês"
          valor={formatarMoeda(painel.saldoMes)}
          icone="wallet-outline"
          corValor={saldoNegativo ? cores.vermelho : cores.texto}
          aoPressionar={irParaAba('FinanceiroTab')}
        />

        <ListaDoses titulo="Doses atrasadas" alertas={painel.atrasados} aoAbrir={abrirAnimal} />
        <ListaDoses titulo="Próximos 7 dias" alertas={painel.proximos} aoAbrir={abrirAnimal} />
      </>
    );
  }

  return (
    <Tela>
      <CartaoVidro estilo={styles.saudacao}>
        <Eyebrow>Início</Eyebrow>
        <Text style={[tipografia.titulo, styles.titulo]}>{saudacao}</Text>
        {local ? <Text style={tipografia.apoio}>{local}</Text> : null}
      </CartaoVidro>
      {conteudo()}
    </Tela>
  );
}

function ListaDoses({ titulo, alertas, aoAbrir }) {
  if (alertas.length === 0) return null;
  return (
    <View style={styles.secao}>
      <View style={styles.tituloSecao}>
        <Eyebrow>{titulo}</Eyebrow>
      </View>
      {alertas.map((a) => (
        <CartaoItem
          key={`${a.animalId}|${a.tipo}|${a.produto}`}
          titulo={`Brinco ${a.brinco}`}
          subtitulo={`${a.produto} · ${formatarData(a.proximaData)}`}
          aoPressionar={() => aoAbrir(a.animalId)}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  saudacao: {
    marginBottom: espaco.md,
  },
  titulo: {
    marginTop: 2,
    marginBottom: espaco.xs,
  },
  subtituloCard: {
    ...tipografia.apoio,
    marginTop: -espaco.xs,
    marginBottom: espaco.sm + espaco.xs,
    paddingHorizontal: espaco.md,
  },
  secao: {
    marginTop: espaco.md,
  },
  tituloSecao: {
    marginBottom: espaco.sm,
  },
});
