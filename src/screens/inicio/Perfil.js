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
import { temErros, validarPerfil } from '../../utils/validacao';
import { formatarWhatsapp } from '../../utils/whatsapp';

export default function Perfil() {
  const { user, perfil, atualizarPerfil, sair } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario({
    nome: perfil?.nome ?? '',
    propriedade: perfil?.propriedade ?? '',
    municipio: perfil?.municipio ?? '',
    whatsapp: formatarWhatsapp(perfil?.whatsapp),
  });
  const [salvando, setSalvando] = useState(false);
  const [saindo, setSaindo] = useState(false);

  async function aoSalvar() {
    if (salvando) return;
    const novosErros = validarPerfil(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;

    setSalvando(true);
    try {
      await atualizarPerfil(valores);
      Alert.alert('Perfil salvo', 'Seus dados foram atualizados.');
    } catch (e) {
      Alert.alert('Não foi possível salvar', mensagemErro(e));
    } finally {
      setSalvando(false);
    }
  }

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
      <CartaoVidro>
        <Eyebrow>Seu perfil</Eyebrow>
        <Text style={[tipografia.titulo, styles.titulo]}>{perfil?.nome || 'Meus dados'}</Text>
        <Text style={[tipografia.apoio, styles.email]}>{user?.email}</Text>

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

const styles = StyleSheet.create({
  titulo: {
    marginTop: 2,
  },
  email: {
    marginTop: espaco.xs,
    marginBottom: espaco.md,
  },
  sair: {
    marginTop: espaco.md,
  },
});
