import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';

import Botao from '../../components/Botao';
import Campo from '../../components/Campo';
import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Logo from '../../components/Logo';
import Tela from '../../components/Tela';
import { useAuth } from '../../contexts/AuthContext';
import useFormulario from '../../hooks/useFormulario';
import { espaco, tipografia } from '../../theme';
import { mensagemErro } from '../../utils/errosFirebase';
import { temErros, TAMANHO_MINIMO_SENHA, validarCadastro } from '../../utils/validacao';

const VAZIO = {
  nome: '',
  propriedade: '',
  municipio: '',
  whatsapp: '',
  email: '',
  senha: '',
  confirmacao: '',
};

export default function Cadastro() {
  const { cadastrar } = useAuth();
  const { valores, erros, setErros, mudar } = useFormulario(VAZIO);
  const [enviando, setEnviando] = useState(false);

  async function aoCadastrar() {
    if (enviando) return;
    const novosErros = validarCadastro(valores);
    setErros(novosErros);
    if (temErros(novosErros)) return;

    setEnviando(true);
    try {
      // Deu certo: a conta já entra logada e o AuthContext troca para as abas.
      await cadastrar(valores);
    } catch (e) {
      setEnviando(false);
      if (e?.contaCriada) {
        // A conta existe e já entrou; só o perfil não foi gravado (o AuthContext tenta de novo).
        Alert.alert(
          'Conta criada',
          `Mas seus dados ainda não foram salvos: ${mensagemErro(e)} O app tenta de novo sozinho; depois confira em Perfil.`,
        );
      } else {
        Alert.alert('Não foi possível criar a conta', mensagemErro(e));
      }
    }
  }

  return (
    <Tela comDock={false}>
      <Logo altura={96} />
      <CartaoVidro estilo={styles.cartao}>
        <Eyebrow>Nova conta</Eyebrow>
        <Text style={[tipografia.titulo, styles.titulo]}>Criar conta</Text>
        <Text style={[tipografia.apoio, styles.apoio]}>
          O WhatsApp é opcional, mas é por ele que os compradores da Feira falam com você.
        </Text>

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
          placeholder={`Mínimo de ${TAMANHO_MINIMO_SENHA} caracteres`}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
        />
        <Campo
          rotulo="Confirmar senha"
          valor={valores.confirmacao}
          aoMudar={mudar('confirmacao')}
          erro={erros.confirmacao}
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={aoCadastrar}
        />

        <Botao
          titulo="Criar conta"
          icone="person-add-outline"
          carregando={enviando}
          aoPressionar={aoCadastrar}
        />
      </CartaoVidro>
    </Tela>
  );
}

const styles = StyleSheet.create({
  cartao: {
    marginTop: espaco.md,
  },
  titulo: {
    marginTop: 2,
  },
  apoio: {
    marginTop: espaco.xs,
    marginBottom: espaco.md,
  },
});
