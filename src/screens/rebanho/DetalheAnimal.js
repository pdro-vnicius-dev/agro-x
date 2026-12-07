import { useMemo } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import BadgeAlerta from '../../components/BadgeAlerta';
import BadgeStatus from '../../components/BadgeStatus';
import Botao from '../../components/Botao';
import Carregando from '../../components/Carregando';
import CartaoItem from '../../components/CartaoItem';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import GraficoBarras from '../../components/GraficoBarras';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { ESPECIES, SEXOS, STATUS_ANIMAL, TIPOS_MANEJO } from '../../constantes';
import { useAuth } from '../../contexts/AuthContext';
import useColecao, { useDocumento } from '../../hooks/useColecao';
import { excluirEmCascata, salvar } from '../../services/firestore';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { rotuloDe } from '../../utils/animais';
import { formatarData, hojeISO } from '../../utils/datas';
import { mensagemErro } from '../../utils/errosFirebase';
import { manejoAtrasado } from '../../utils/manejos';
import { ordenarPorData } from '../../utils/painel';
import { dadosGraficoPeso, formatarPeso, textoGanhoMedio } from '../../utils/pesagens';
import MiniaturaAnimal from './MiniaturaAnimal';

// Excluir o animal leva junto os manejos e pesagens dele (spec §8.5).
const FILHOS_ANIMAL = [
  { colecao: 'manejos', campo: 'animalId' },
  { colecao: 'pesagens', campo: 'animalId' },
];

// Vermelho fica para alertas: vendido e morto são informação, em tons neutros.
const COR_STATUS = {
  ativo: cores.verde,
  vendido: cores.textoSecundario,
  morto: cores.textoTerciario,
};

export default function DetalheAnimal({ navigation, route }) {
  const { id } = route.params;
  const { user } = useAuth();
  const { dado: animal, carregando, erro } = useDocumento('animais', id);
  // Só lê a foto se ela existe: ler documento inexistente é recusado pelas regras.
  const { dado: foto } = useDocumento('fotosAnimais', id, { ativo: animal?.temFoto === true });
  // Estes listeners ficam abertos enquanto a tela existe: sem internet, a exclusão em cascata só
  // acha os filhos que já estão no cache local (spec §8.5).
  const filtroAnimal = { filtros: [['animalId', '==', id]] };
  const { itens: manejos } = useColecao('manejos', filtroAnimal);
  const { itens: pesagens } = useColecao('pesagens', filtroAnimal);
  const manejosRecentes = useMemo(() => ordenarPorData(manejos, 'data', true), [manejos]);
  const pesagensRecentes = useMemo(() => ordenarPorData(pesagens, 'data', true), [pesagens]);
  const dadosGrafico = useMemo(() => dadosGraficoPeso(pesagens), [pesagens]);
  const hoje = hojeISO();

  if (carregando) {
    return (
      <Tela rolavel={false}>
        <Carregando />
      </Tela>
    );
  }
  if (erro || !animal) {
    return (
      <Tela>
        <Vazio
          icone={erro ? 'cloud-offline-outline' : 'search-outline'}
          mensagem={erro ?? 'Este animal não existe mais.'}
        />
      </Tela>
    );
  }

  function confirmarExclusao() {
    const extras = animal.temFoto ? [`fotosAnimais/${id}`] : [];
    // Sem await: volta para a lista na hora; o lote some com o animal assim que é montado.
    excluirEmCascata('animais', id, user.uid, FILHOS_ANIMAL, extras).catch((e) =>
      Alert.alert('Não foi possível excluir', mensagemErro(e)),
    );
    navigation.popTo('ListaAnimais');
  }

  function confirmarVenda() {
    // Sem await (spec §8.4). O lançamento nasce pré-preenchido; o valor fica por conta do usuário.
    const { promessa } = salvar('animais', { status: 'vendido' }, user.uid, id);
    promessa.catch((e) => Alert.alert('Não foi possível marcar como vendido', mensagemErro(e)));
    // `initial: false` mantém o Resumo Financeiro embaixo do formulário: ao salvar, goBack() cai nele.
    navigation.navigate('FinanceiroTab', {
      screen: 'FormLancamento',
      initial: false,
      params: {
        preenchido: {
          tipo: 'entrada',
          categoria: 'Venda de animal',
          origem: 'rebanho',
          refId: id,
          descricao: `Venda do animal ${animal.brinco}`,
          data: hojeISO(),
        },
      },
    });
  }

  function aoMarcarVendido() {
    Alert.alert(
      'Marcar como vendido?',
      `O brinco ${animal.brinco} sai da lista de ativos e abrimos um lançamento de entrada para você registrar a venda.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Marcar como vendido', onPress: confirmarVenda },
      ],
    );
  }

  function aoExcluir() {
    Alert.alert(
      'Excluir animal?',
      `O brinco ${animal.brinco} será apagado junto com os manejos, as pesagens e a foto dele. Não dá para desfazer.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Excluir', style: 'destructive', onPress: confirmarExclusao },
      ],
    );
  }

  return (
    <Tela>
      <CartaoVidro>
        <View style={styles.topo}>
          <MiniaturaAnimal base64={foto?.base64} />
          <View style={styles.identificacao}>
            <Eyebrow>{rotuloDe(ESPECIES, animal.especie)}</Eyebrow>
            <Text style={tipografia.titulo} numberOfLines={2}>
              Brinco {animal.brinco}
            </Text>
            {animal.nome ? <Text style={tipografia.apoio}>{animal.nome}</Text> : null}
            <BadgeStatus
              texto={rotuloDe(STATUS_ANIMAL, animal.status)}
              cor={COR_STATUS[animal.status] ?? cores.textoSecundario}
            />
          </View>
        </View>
        {animal.pendente ? <Text style={styles.pendente}>⏳ sincronizando</Text> : null}

        <View style={styles.dados}>
          <Linha rotulo="Sexo" valor={rotuloDe(SEXOS, animal.sexo)} />
          <Linha rotulo="Raça" valor={animal.raca} />
          <Linha
            rotulo="Nascimento"
            valor={animal.nascimento ? formatarData(animal.nascimento) : null}
          />
          {animal.sexo === 'femea' ? (
            <Linha
              rotulo="Previsão de parto"
              valor={animal.previsaoParto ? formatarData(animal.previsaoParto) : null}
            />
          ) : null}
        </View>

        {animal.obs ? (
          <View style={styles.obs}>
            <Eyebrow>Observações</Eyebrow>
            <Text style={[tipografia.corpo, styles.textoObs]}>{animal.obs}</Text>
          </View>
        ) : null}
      </CartaoVidro>

      <CartaoVidro estilo={styles.secao}>
        <Eyebrow>Manejos</Eyebrow>
        <View style={styles.lista}>
          {manejosRecentes.length === 0 ? (
            <Text style={tipografia.apoio}>Nenhum manejo registrado.</Text>
          ) : (
            manejosRecentes.map((m) => (
              <CartaoItem
                key={m.id}
                titulo={`${rotuloDe(TIPOS_MANEJO, m.tipo)} · ${m.produto}`}
                subtitulo={
                  m.proximaData
                    ? `${formatarData(m.data)} · próxima em ${formatarData(m.proximaData)}`
                    : formatarData(m.data)
                }
                direita={
                  manejoAtrasado(m, manejos, animal, hoje) ? (
                    <BadgeAlerta quantidade={1} tipo="atrasado" />
                  ) : null
                }
                pendente={m.pendente}
                aoPressionar={() => navigation.navigate('FormManejo', { animalId: id, id: m.id })}
              />
            ))
          )}
        </View>
        <Botao
          titulo="+ Manejo"
          variante="secundario"
          aoPressionar={() => navigation.navigate('FormManejo', { animalId: id })}
        />
      </CartaoVidro>

      <CartaoVidro estilo={styles.secao}>
        <Eyebrow>Pesagens</Eyebrow>
        <View style={styles.lista}>
          {pesagensRecentes.length === 0 ? (
            <Text style={tipografia.apoio}>Nenhuma pesagem registrada.</Text>
          ) : (
            <>
              <GraficoBarras dados={dadosGrafico} unidade="kg" />
              <Text style={[tipografia.corpo, styles.ganho]}>{textoGanhoMedio(pesagens)}</Text>
              {pesagensRecentes.map((p) => (
                <CartaoItem
                  key={p.id}
                  titulo={formatarPeso(p.pesoKg)}
                  subtitulo={formatarData(p.data)}
                  pendente={p.pendente}
                  aoPressionar={() => navigation.navigate('FormPesagem', { animalId: id, id: p.id })}
                />
              ))}
            </>
          )}
        </View>
        <Botao
          titulo="+ Pesagem"
          variante="secundario"
          aoPressionar={() => navigation.navigate('FormPesagem', { animalId: id })}
        />
      </CartaoVidro>

      {animal.status === 'ativo' ? (
        <Botao
          titulo="Marcar como vendido"
          icone="cash-outline"
          aoPressionar={aoMarcarVendido}
          estilo={styles.vender}
        />
      ) : null}

      <View style={styles.acoes}>
        <Botao
          titulo="Editar"
          variante="secundario"
          icone="create-outline"
          aoPressionar={() => navigation.navigate('FormAnimal', { id })}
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
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.md,
  },
  identificacao: {
    flex: 1,
    gap: espaco.xs,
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
  obs: {
    marginTop: espaco.md,
  },
  textoObs: {
    marginTop: espaco.xs,
  },
  secao: {
    marginTop: espaco.md,
  },
  lista: {
    marginVertical: espaco.md,
  },
  ganho: {
    marginVertical: espaco.md,
  },
  vender: {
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
