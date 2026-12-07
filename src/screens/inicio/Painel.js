import { StyleSheet, Text } from 'react-native';

import CartaoVidro from '../../components/CartaoVidro';
import Eyebrow from '../../components/Eyebrow';
import Tela from '../../components/Tela';
import Vazio from '../../components/Vazio';
import { useAuth } from '../../contexts/AuthContext';
import { espaco, tipografia } from '../../theme';

// Painel provisório (Task 5): saudação do perfil. Os cards de resumo chegam na Task 11.
// Logo e botão de Perfil ficam no cabeçalho (AppTabs → InicioStack).
export default function Painel() {
  const { perfil } = useAuth();
  const saudacao = perfil?.nome ? `Olá, ${perfil.nome}` : 'Olá!';
  const local = [perfil?.propriedade, perfil?.municipio].filter(Boolean).join(' · ');

  return (
    <Tela>
      <CartaoVidro>
        <Eyebrow>Início</Eyebrow>
        <Text style={[tipografia.titulo, styles.titulo]}>{saudacao}</Text>
        {local ? <Text style={tipografia.apoio}>{local}</Text> : null}
      </CartaoVidro>
      <Vazio
        icone="stats-chart-outline"
        mensagem="Em breve, os resumos do rebanho, da roça e das finanças aparecem aqui."
      />
    </Tela>
  );
}

const styles = StyleSheet.create({
  titulo: {
    marginTop: 2,
    marginBottom: espaco.xs,
  },
});
