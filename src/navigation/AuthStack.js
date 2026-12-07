import { createNativeStackNavigator } from '@react-navigation/native-stack';

import Cadastro from '../screens/auth/Cadastro';
import EsqueciSenha from '../screens/auth/EsqueciSenha';
import Login from '../screens/auth/Login';
import { opcoesPilha } from './opcoesPilha';

const Pilha = createNativeStackNavigator();

// Telas de quem não entrou. O título fica no cartão de cada tela; o cabeçalho só traz o voltar.
export default function AuthStack() {
  return (
    <Pilha.Navigator screenOptions={{ ...opcoesPilha, title: '' }}>
      <Pilha.Screen name="Login" component={Login} options={{ headerShown: false }} />
      <Pilha.Screen name="Cadastro" component={Cadastro} />
      <Pilha.Screen name="EsqueciSenha" component={EsqueciSenha} />
    </Pilha.Navigator>
  );
}
