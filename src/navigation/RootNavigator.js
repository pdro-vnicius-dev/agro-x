import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { useAuth } from '../contexts/AuthContext';
import Splash from '../screens/Splash';
import AppTabs from './AppTabs';
import AuthStack from './AuthStack';

const Raiz = createNativeStackNavigator();

// Splash enquanto o Firebase não responde se há sessão salva; depois, abas (logado) ou
// AuthStack. Trocar `user` troca a pilha inteira: não há como "voltar" para o Login logado.
export default function RootNavigator() {
  const { user, carregando } = useAuth();

  if (carregando) return <Splash />;

  return (
    <Raiz.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Raiz.Screen name="AppTabs" component={AppTabs} />
      ) : (
        <Raiz.Screen
          name="AuthStack"
          component={AuthStack}
          // Ao sair, o Login entra como "voltando" (animação de pop), não como tela nova.
          options={{ animationTypeForReplace: 'pop' }}
        />
      )}
    </Raiz.Navigator>
  );
}
