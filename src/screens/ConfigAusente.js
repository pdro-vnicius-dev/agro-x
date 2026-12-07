import { StyleSheet, Text, View } from 'react-native';

import CartaoVidro from '../components/CartaoVidro';
import Eyebrow from '../components/Eyebrow';
import Logo from '../components/Logo';
import Tela from '../components/Tela';
import { mensagemAusente } from '../config/ambiente';
import { cores, espaco, fonte, tamanho, tipografia } from '../theme';

// Mostrada pelo App.js quando falta alguma variável EXPO_PUBLIC_FIREBASE_* (o firebase.js
// nem é carregado): mensagem clara em vez de tela branca (spec §10).
export default function ConfigAusente({ nome }) {
  return (
    <Tela comDock={false}>
      <View style={styles.centro}>
        <Logo variante="recorte" altura={48} />
        <CartaoVidro estilo={styles.cartao}>
          <Eyebrow>Configuração</Eyebrow>
          <Text style={[tipografia.titulo, styles.titulo]}>Firebase não configurado</Text>
          <Text style={styles.erro}>{mensagemAusente(nome)}</Text>
          <Text style={tipografia.apoio}>
            Preencha o arquivo .env e reinicie com npx expo start -c
          </Text>
        </CartaoVidro>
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
    marginTop: espaco.lg,
  },
  titulo: {
    marginTop: 2,
    marginBottom: espaco.md,
  },
  erro: {
    fontFamily: fonte.medio,
    fontSize: tamanho.pequeno,
    color: cores.vermelho,
    marginBottom: espaco.sm,
  },
});
