import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Tela from '../../components/Tela';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { espaco, tipografia } from '../../theme';
import { mensagemErro } from '../../utils/errosFirebase';
import { alteracoesPerfil } from '../../utils/perfil';
import { temErros, validarPerfil } from '../../utils/validacao';
import { formatarWhatsapp } from '../../utils/whatsapp';

export default function Perfil() {
  const { user, perfil, sair } = useAuth();
  const [saindo, setSaindo] = useState(false);

  async function confirmarSaida() {
    setSaindo(true);
    try {
      // Deu certo: o AuthContext volta para o Login e esta tela sai.
      await sair();
    } catch (e) {
      setSaindo(false);
      Alert.alert('Não foi possível sair', mensagemErro(e));
    }
  }

  function aoSair() {
    Alert.alert('Sair da conta?', 'Para entrar de novo você vai precisar do e-mail e da senha.', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: confirmarSaida },
    ]);
  }

  return (
    <Tela>
      {/* O formulário só existe com o perfil lido: nasce com os dados salvos e nunca grava
          campos em branco por cima deles. Sair funciona nos dois casos. */}
      {perfil ? (
        <FormularioPerfil perfil={perfil} email={user?.email} />
      ) : (
        <PerfilNaoCarregado email={user?.email} />
      )}

      <Botao
        titulo="Sair"
        variante="secundario"
        icone="log-out-outline"
        carregando={saindo}
        aoPressionar={aoSair}
        estilo={styles.sair}
      />
    </Tela>
  );
}

function FormularioPerfil({ perfil, email }) {
  const { atualizarPerfil } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario({
    nome: perfil.nome ?? '',
    propriedade: perfil.propriedade ?? '',
    municipio: perfil.municipio ?? '',
    whatsapp: formatarWhatsapp(perfil.whatsapp),
  });
  const [salvando, setSalvando] = useState(false);

  async function aoSalvar() {
    if (salvando) return;
    const novosErros = validarPerfil(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;

    // Só o que mudou em relação ao perfil carregado vai para o merge.
    const alteracoes = alteracoesPerfil(perfil, valores);
    if (!alteracoes || !Object.keys(alteracoes).length) {
      Alert.alert('Nada para salvar', 'Você não mudou nenhum dado.');
      return;
    }

    setSalvando(true);
    try {
      await atualizarPerfil(alteracoes);
      Alert.alert('Perfil salvo', 'Seus dados foram atualizados.');
    } catch (e) {
      Alert.alert('Não foi possível salvar', mensagemErro(e));
    } finally {
      setSalvando(false);
    }
  }

  return (
    <CartaoVidro>
      <Eyebrow>Seu perfil</Eyebrow>
      <Text style={[tipografia.titulo, styles.titulo]}>{perfil.nome || 'Meus dados'}</Text>
      <Text style={[tipografia.apoio, styles.email]}>{email}</Text>

      <Campo
        rotulo="Seu nome"
        valor={valores.nome}
        aoMudar={mudar('nome')}
        erro={erros.nome}
        placeholder="Ex.: Maria da Silva"
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />
      <Campo
        rotulo="Propriedade"
        valor={valores.propriedade}
        aoMudar={mudar('propriedade')}
        placeholder="Ex.: Sítio Boa Vista"
        autoCapitalize="words"
      />
      <Campo
        rotulo="Município"
        valor={valores.municipio}
        aoMudar={mudar('municipio')}
        placeholder="Ex.: Ouricuri"
        autoCapitalize="words"
      />
      <Campo
        rotulo="WhatsApp"
        valor={valores.whatsapp}
        aoMudar={mudar('whatsapp')}
        erro={erros.whatsapp}
        placeholder="(87) 99999-1234"
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
      />
      <Botao titulo="Salvar" icone="checkmark" carregando={salvando} aoPressionar={aoSalvar} />
    </CartaoVidro>
  );
}

// Perfil ainda não lido (ex.: app aberto sem internet). O AuthContext tenta de novo sozinho;
// o botão só adianta a tentativa.
function PerfilNaoCarregado({ email }) {
  const { recarregarPerfil } = useAuth();
  const [tentando, setTentando] = useState(false);

  async function aoTentarDeNovo() {
    if (tentando) return;
    setTentando(true);
    try {
      // Deu certo: o perfil chega pelo contexto e o formulário aparece no lugar deste cartão.
      await recarregarPerfil();
    } catch (e) {
      Alert.alert('Não foi possível carregar', mensagemErro(e));
    } finally {
      setTentando(false);
    }
  }

  return (
    <CartaoVidro>
      <Eyebrow>Seu perfil</Eyebrow>
      <Text style={[tipografia.titulo, styles.titulo]}>Dados ainda não carregados</Text>
      <Text style={[tipografia.apoio, styles.email]}>{email}</Text>
      <Text style={[tipografia.apoio, styles.aviso]}>
        Seus dados ainda não chegaram. Confira a internet: o app tenta de novo sozinho, ou toque
        abaixo.
      </Text>
      <Botao
        titulo="Tentar de novo"
        variante="secundario"
        icone="refresh"
        carregando={tentando}
        aoPressionar={aoTentarDeNovo}
      />
    </CartaoVidro>
  );
}

const styles = StyleSheet.create({
  titulo: {
    marginTop: 2,
  },
  email: {
    marginTop: espaco.xs,
    marginBottom: espaco.md,
  },
  aviso: {
    marginBottom: espaco.md,
  },
  sair: {
    marginTop: espaco.md,
  },
});
