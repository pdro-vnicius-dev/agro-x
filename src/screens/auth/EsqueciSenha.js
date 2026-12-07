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
import { validarEmail } from '../../utils/validacao';

export default function EsqueciSenha({ navigation }) {
  const { recuperarSenha } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario({ email: '' });
  const [enviando, setEnviando] = useState(false);

  async function aoEnviar() {
    if (enviando) return;
    const erroEmail = validarEmail(valores.email);
    setErros(erroEmail ? { email: erroEmail } : {});
    if (erroEmail) return;

    setEnviando(true);
    try {
      await recuperarSenha(valores.email);
      // O Firebase não revela se o e-mail tem conta; a mensagem também não.
      Alert.alert(
        'E-mail enviado',
        'Se houver uma conta com esse e-mail, chega nele um link para criar uma nova senha. Confira também a caixa de spam.',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e) {
      Alert.alert('Não foi possível enviar', mensagemErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <Tela comDock={false}>
      <CartaoVidro>
        <Eyebrow>Recuperar acesso</Eyebrow>
        <Text style={[tipografia.titulo, styles.titulo]}>Esqueci a senha</Text>
        <Text style={[tipografia.apoio, styles.apoio]}>
          Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.
        </Text>
        <Campo
          rotulo="E-mail"
          valor={valores.email}
          aoMudar={mudar('email')}
          erro={erros.email}
          placeholder="seu@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={aoEnviar}
        />
        <Botao titulo="Enviar link" icone="mail-outline" carregando={enviando} aoPressionar={aoEnviar} />
      </CartaoVidro>
    </Tela>
  );
}

const styles = StyleSheet.create({
  titulo: {
    marginTop: 2,
  },
  apoio: {
    marginTop: espaco.xs,
    marginBottom: espaco.md,
  },
});
