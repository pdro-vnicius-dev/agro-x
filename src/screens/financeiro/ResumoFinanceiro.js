import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import BotaoFlutuante, { TAMANHO_BOTAO_FLUTUANTE } from '../../components/BotaoFlutuante';
import CardResumo from '../../components/CardResumo';
import CartaoItem from '../../components/CartaoItem';
import Carregando from '../../components/Carregando';
import Seletor from '../../components/Seletor';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { ORIGENS } from '../../constantes';
import useColecao from '../../hooks/useColecao';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { TODAS, rotuloDe } from '../../utils/animais';
import { formatarData, formatarMes, hojeISO, mesISO } from '../../utils/datas';
import { filtrarLancamentos, mesAnterior, mesProximo } from '../../utils/lancamentos';
import { formatarMoeda } from '../../utils/moeda';
import { resumoMes } from '../../utils/painel';

const OPCOES_ORIGEM = [{ valor: TODAS, rotulo: 'Todas' }, ...ORIGENS];

// Resumo do mês: setas de mês, entradas/saídas/saldo, filtro por origem e a lista (mais recentes
// primeiro). Verde = entrada; vermelho só em texto (saídas e saldo negativo), nunca em fundo.
export default function ResumoFinanceiro({ navigation }) {
  const { itens: lancamentos, carregando, erro } = useColecao('lancamentos');
  const [mes, setMes] = useState(() => mesISO(hojeISO()));
  const [origem, setOrigem] = useState(TODAS);

  const resumo = useMemo(() => resumoMes(lancamentos, mes), [lancamentos, mes]);
  const visiveis = useMemo(
    () => filtrarLancamentos(lancamentos, mes, origem),
    [lancamentos, mes, origem],
  );

  const novoLancamento = () => navigation.navigate('FormLancamento');

  function conteudo() {
    if (carregando) return <Carregando />;
    if (erro) return <Vazio icone="cloud-offline-outline" mensagem={erro} />;
    if (lancamentos.length === 0) {
      return (
        <Vazio
          icone="wallet-outline"
          mensagem="Nenhum lançamento ainda. Registre a primeira entrada ou saída."
          acao={{ titulo: 'Novo lançamento', aoPressionar: novoLancamento }}
        />
      );
    }
    return (
      <FlatList
        data={visiveis}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ItemLancamento
            lancamento={item}
            aoPressionar={() => navigation.navigate('FormLancamento', { id: item.id })}
          />
        )}
        // Elemento (não componente): o cabeçalho não é recriado a cada toque.
        ListHeaderComponent={
          <Cabecalho
            mes={mes}
            aoMudarMes={setMes}
            resumo={resumo}
            origem={origem}
            aoMudarOrigem={setOrigem}
          />
        }
        ListEmptyComponent={
          <Vazio icone="search-outline" mensagem="Nenhum lançamento neste mês com esse filtro." />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.lista}
      />
    );
  }

  return (
    <View style={styles.raiz}>
      <Tela rolavel={false}>{conteudo()}</Tela>
      {carregando || erro ? null : (
        <BotaoFlutuante rotulo="Novo lançamento" aoPressionar={novoLancamento} />
      )}
    </View>
  );
}

function Cabecalho({ mes, aoMudarMes, resumo, origem, aoMudarOrigem }) {
  const saldoNegativo = resumo.saldo < 0;
  return (
    <View>
      <View style={styles.seletorMes}>
        <Pressable
          onPress={() => aoMudarMes(mesAnterior(mes))}
          accessibilityRole="button"
          accessibilityLabel="Mês anterior"
          hitSlop={8}
          style={styles.seta}
        >
          <Ionicons name="chevron-back" size={22} color={cores.texto} />
        </Pressable>
        <Text style={styles.mes} numberOfLines={1}>
          {formatarMes(mes)}
        </Text>
        <Pressable
          onPress={() => aoMudarMes(mesProximo(mes))}
          accessibilityRole="button"
          accessibilityLabel="Próximo mês"
          hitSlop={8}
          style={styles.seta}
        >
          <Ionicons name="chevron-forward" size={22} color={cores.texto} />
        </Pressable>
      </View>

      <CardResumo
        titulo="Entradas"
        valor={formatarMoeda(resumo.entradas)}
        icone="arrow-down-circle-outline"
        cor={cores.verde}
        corValor={cores.verde}
      />
      <CardResumo
        titulo="Saídas"
        valor={formatarMoeda(resumo.saidas)}
        icone="arrow-up-circle-outline"
        cor={cores.vermelho}
        corValor={cores.vermelho}
      />
      <CardResumo
        titulo="Saldo do mês"
        valor={formatarMoeda(resumo.saldo)}
        icone="wallet-outline"
        cor={saldoNegativo ? cores.vermelho : cores.verde}
        corValor={saldoNegativo ? cores.vermelho : cores.verde}
      />

      <Seletor rotulo="Origem" opcoes={OPCOES_ORIGEM} valor={origem} aoMudar={aoMudarOrigem} />
    </View>
  );
}

function ItemLancamento({ lancamento, aoPressionar }) {
  const entrada = lancamento.tipo === 'entrada';
  const detalhes = [
    lancamento.descricao ? lancamento.categoria : null,
    formatarData(lancamento.data),
    rotuloDe(ORIGENS, lancamento.origem),
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <CartaoItem
      titulo={lancamento.descricao || lancamento.categoria}
      subtitulo={detalhes}
      pendente={lancamento.pendente}
      direita={
        <Text style={[styles.valor, { color: entrada ? cores.verde : cores.vermelho }]} numberOfLines={1}>
          {entrada ? '+ ' : '− '}
          {formatarMoeda(lancamento.valorCentavos)}
        </Text>
      }
      aoPressionar={aoPressionar}
    />
  );
}

const styles = StyleSheet.create({
  raiz: {
    flex: 1,
  },
  // Espaço no fim para o último lançamento não ficar embaixo do "+".
  lista: {
    flexGrow: 1,
    paddingBottom: TAMANHO_BOTAO_FLUTUANTE + espaco.md,
  },
  seletorMes: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: espaco.md,
  },
  seta: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mes: {
    ...tipografia.titulo,
    flex: 1,
    textAlign: 'center',
    textTransform: 'capitalize',
  },
  valor: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.normal,
  },
});
