import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import BadgeAlerta from '../components/BadgeAlerta';
import BadgeStatus from '../components/BadgeStatus';
import Botao from '../components/Botao';
import Campo from '../components/Campo';
import CampoData from '../components/CampoData';
import Carregando from '../components/Carregando';
import CardResumo from '../components/CardResumo';
import CartaoItem from '../components/CartaoItem';
import CartaoVidro from '../components/CartaoVidro';
import Eyebrow from '../components/Eyebrow';
import GraficoBarras from '../components/GraficoBarras';
import KpiTile from '../components/KpiTile';
import Logo from '../components/Logo';
import Seletor from '../components/Seletor';
import Tela from '../components/Tela';
import Vazio from '../components/Vazio';
import { mensagemAusente, variavelAusente } from '../config/ambiente';
import { ESPECIES } from '../constantes';
import { cores, espaco, fonte, tamanho, tipografia } from '../theme';

// Vitrine temporária (Task 4) para conferir o design system no Expo Go.
// A Task 5 troca o App.js pela navegação.

function verificarFirebase() {
  // Confere o .env ANTES de carregar o Firebase: no Metro, um módulo que lança ao carregar é
  // reportado como erro fatal (guardedLoadModule) e o try/catch de quem chamou nunca o vê.
  const ausente = variavelAusente();
  if (ausente) {
    const erro = mensagemAusente(ausente);
    console.log(erro);
    return { projectId: null, erro };
  }
  // require (e não import): com a configuração incompleta o módulo nem chega a ser carregado.
  const { auth } = require('../config/firebase');
  const projectId = auth.app.options.projectId;
  console.log('Firebase projectId:', projectId);
  return { projectId, erro: null };
}

const PESAGENS = [
  { rotulo: '02/09', valor: 21.4 },
  { rotulo: '16/09', valor: 23 },
  { rotulo: '30/09', valor: 24.8 },
  { rotulo: '14/10', valor: 26.1 },
  { rotulo: '28/10', valor: 27.5 },
  { rotulo: '11/11', valor: 29.2 },
  { rotulo: '25/11', valor: 30.4 },
  { rotulo: '07/12', valor: 32.5 },
];

const avisar = (texto) => () => Alert.alert('Catálogo', texto);

function Secao({ eyebrow, titulo, children }) {
  return (
    <CartaoVidro estilo={styles.secao}>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Text style={[tipografia.titulo, styles.tituloSecao]}>{titulo}</Text>
      {children}
    </CartaoVidro>
  );
}

export default function CatalogoComponentes() {
  const [firebase] = useState(verificarFirebase);
  const [nome, setNome] = useState('');
  const [brinco, setBrinco] = useState('');
  const [data, setData] = useState(null);
  const [especie, setEspecie] = useState('caprino');

  return (
    <Tela comDock={false}>
      <Logo variante="recorte" altura={56} />
      {firebase.erro ? (
        <Text style={styles.erroFirebase}>{firebase.erro}</Text>
      ) : (
        <Text style={styles.okFirebase}>Firebase: {firebase.projectId}</Text>
      )}

      <CartaoVidro estilo={styles.secao}>
        <View style={styles.cabecalho}>
          <View style={styles.flex}>
            <Eyebrow>Catálogo · Liquid Glass</Eyebrow>
            <Text style={[tipografia.titulo, styles.tituloSecao]}>Rebanho em dia</Text>
          </View>
          <BadgeStatus texto="Em dia" cor={cores.verde} />
        </View>
        <View style={styles.kpis}>
          <KpiTile rotulo="Animais" valor="48" legenda="+3 este mês" corLegenda={cores.verde} />
          <KpiTile rotulo="Ganho médio" valor="112 g" legenda="por dia" />
          <KpiTile rotulo="Doses" valor="02" legenda="Atenção" corLegenda={cores.vermelho} comPonto />
        </View>
        <View style={styles.rodape}>
          <Text style={styles.textoRodape}>Sítio Boa Vista · Ouricuri</Text>
          <Text style={styles.textoRodapeVerde}>+2,1 kg no mês</Text>
        </View>
      </CartaoVidro>

      <Secao eyebrow="Status" titulo="Badges">
        <View style={styles.linhaWrap}>
          <BadgeStatus texto="Ativo" cor={cores.verde} />
          <BadgeStatus texto="Atrasado" cor={cores.vermelho} />
          <BadgeAlerta quantidade={2} tipo="atrasado" />
          <BadgeAlerta quantidade={1} tipo="proximo" />
        </View>
      </Secao>

      <Secao eyebrow="Ações" titulo="Botões">
        <View style={styles.pilha}>
          <Botao titulo="Salvar animal" icone="add" aoPressionar={avisar('primario')} />
          <Botao titulo="Cancelar" variante="secundario" aoPressionar={avisar('secundario')} />
          <Botao
            titulo="Chamar no WhatsApp"
            variante="escuro"
            icone="logo-whatsapp"
            aoPressionar={avisar('escuro')}
          />
          <Botao titulo="Excluir" variante="perigo" icone="trash-outline" aoPressionar={avisar('perigo')} />
          <Botao titulo="Salvando" carregando />
        </View>
      </Secao>

      <Secao eyebrow="Formulário" titulo="Campos">
        <Campo rotulo="Nome do animal" valor={nome} aoMudar={setNome} placeholder="Ex.: Mimosa" />
        <Campo
          rotulo="Brinco"
          valor={brinco}
          aoMudar={setBrinco}
          placeholder="Ex.: 012"
          erro="Informe o brinco."
        />
        <CampoData rotulo="Data da vacina" valor={data} aoMudar={setData} opcional />
        <Seletor rotulo="Espécie" opcoes={ESPECIES} valor={especie} aoMudar={setEspecie} />
      </Secao>

      <Secao eyebrow="Listas" titulo="Itens">
        <CartaoItem
          titulo="012 · Mimosa"
          subtitulo="Caprino · fêmea · 32,5 kg"
          direita={<BadgeAlerta quantidade={1} tipo="atrasado" />}
          aoPressionar={avisar('item')}
        />
        <CartaoItem titulo="Venda de leite" subtitulo="05/12/2026 · Rebanho" direita="R$ 180,00" pendente />
      </Secao>

      <CardResumo
        titulo="Saldo do mês"
        valor="R$ 1.250,00"
        icone="wallet-outline"
        aoPressionar={avisar('resumo')}
      />
      <CardResumo titulo="Doses atrasadas" valor="2" icone="alert-circle-outline" cor={cores.vermelho} />

      <Secao eyebrow="Pesagens" titulo="Ganho de peso">
        <GraficoBarras dados={PESAGENS} unidade="kg" />
      </Secao>

      <Secao eyebrow="Estados" titulo="Vazio e carregando">
        <Vazio
          icone="leaf-outline"
          mensagem="Nenhum plantio cadastrado ainda."
          acao={{ titulo: 'Cadastrar plantio', aoPressionar: avisar('vazio') }}
        />
        <View style={styles.caixaCarregando}>
          <Carregando />
        </View>
      </Secao>

      <Secao eyebrow="Marca" titulo="Logo completa">
        <Logo altura={110} />
      </Secao>
    </Tela>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  erroFirebase: {
    textAlign: 'center',
    marginTop: espaco.sm,
    marginBottom: espaco.md,
    fontFamily: fonte.medio,
    fontSize: tamanho.eyebrow,
    color: cores.vermelho,
  },
  okFirebase: {
    textAlign: 'center',
    marginTop: espaco.sm,
    marginBottom: espaco.md,
    fontFamily: fonte.regular,
    fontSize: tamanho.eyebrow,
    color: cores.textoTerciario,
  },
  secao: {
    marginBottom: espaco.md,
  },
  tituloSecao: {
    marginTop: 2,
    marginBottom: espaco.md,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: espaco.sm,
  },
  kpis: {
    flexDirection: 'row',
    gap: espaco.sm,
  },
  rodape: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: espaco.md + espaco.xs,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: cores.divisor,
  },
  textoRodape: {
    fontFamily: fonte.regular,
    fontSize: 12,
    color: cores.textoSecundario,
  },
  textoRodapeVerde: {
    fontFamily: fonte.medio,
    fontSize: 12,
    color: cores.verde,
  },
  linhaWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: espaco.sm,
  },
  pilha: {
    gap: espaco.sm + espaco.xs,
  },
  caixaCarregando: {
    height: 120,
  },
});
