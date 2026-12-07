import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '../contexts/AuthContext';
import { cores } from '../theme';
import RootNavigator from './RootNavigator';

// Carregado pelo App.js só quando o .env está completo: importar o Firebase antes disso
// derrubaria o app (firebase.js lança se faltar variável).

// Fundo areia por trás das telas (transições, cabeçalhos transparentes) em vez do cinza padrão.
const temaNavegacao = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: cores.verde,
    background: cores.areia100,
    card: cores.areia100,
    text: cores.texto,
    border: cores.divisor,
    notification: cores.vermelho,
  },
};

export default function AppRaiz() {
  return (
    <SafeAreaProvider>
      <NavigationContainer theme={temaNavegacao}>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
