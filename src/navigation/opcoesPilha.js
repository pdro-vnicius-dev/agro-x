import { cores, fonte, tamanho } from '../theme';

// Cabeçalho de todas as pilhas: transparente sobre o FundoTela (sem faixa branca), título em
// Inter semibold. Com headerTransparent o conteúdo começaria atrás do cabeçalho — a Tela lê a
// altura dele (HeaderHeightContext) e começa logo abaixo.
export const opcoesPilha = {
  headerTransparent: true,
  headerShadowVisible: false,
  headerTintColor: cores.texto,
  headerTitleStyle: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.cabecalho,
    color: cores.texto,
  },
  headerBackButtonDisplayMode: 'minimal',
};
