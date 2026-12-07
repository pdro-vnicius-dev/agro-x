import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Logo from '../../components/Logo';
import Tela from '../../components/Tela';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { cores, espaco, fonte, tamanho, tipografia } from '../../theme';
import { mensagemErro } from '../../utils/errosFirebase';
import { temErros, validarLogin } from '../../utils/validacao';

export default function Login({ navigation }) {
  const { entrar } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario({ email: '', senha: '' });
  const [enviando, setEnviando] = useState(false);

  async function aoEntrar() {
    if (enviando) return;
    const novosErros = validarLogin(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;

    setEnviando(true);
    try {
      // Deu certo: o AuthContext troca para as abas e esta tela sai (o botão gira até lá).
      await entrar(valores.email, valores.senha);
    } catch (e) {
      setEnviando(false);
      Alert.alert('Não foi possível entrar', mensagemErro(e));
    }
  }

  return (
    <Tela comDock={false}>
      <View style={styles.centro}>
        <Logo altura={130} />
        <CartaoVidro estilo={styles.cartao}>
          <Eyebrow>Acesso</Eyebrow>
          <Text style={[tipografia.titulo, styles.titulo]}>Entrar</Text>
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
          />
          <Campo
            rotulo="Senha"
            valor={valores.senha}
            aoMudar={mudar('senha')}
            erro={erros.senha}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={aoEntrar}
          />
          <Botao titulo="Entrar" icone="log-in-outline" carregando={enviando} aoPressionar={aoEntrar} />
          <Pressable
            onPress={() => navigation.navigate('EsqueciSenha')}
            accessibilityRole="button"
            hitSlop={8}
            style={styles.link}
          >
            <Text style={styles.textoLink}>Esqueci a senha</Text>
          </Pressable>
        </CartaoVidro>

        <Text style={[tipografia.apoio, styles.pergunta]}>Ainda não tem conta?</Text>
        <Botao
          titulo="Criar conta"
          variante="secundario"
          icone="person-add-outline"
          aoPressionar={() => navigation.navigate('Cadastro')}
        />
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    justifyContent: 'center',
  },
  cartao: {
    marginTop: espaco.md,
  },
  titulo: {
    marginTop: 2,
    marginBottom: espaco.md,
  },
  link: {
    alignSelf: 'center',
    marginTop: espaco.md,
  },
  textoLink: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.pequeno,
    color: cores.verde,
  },
  pergunta: {
    textAlign: 'center',
    marginTop: espaco.lg,
    marginBottom: espaco.sm,
  },
});
