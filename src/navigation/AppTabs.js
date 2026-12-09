import Ionicons from '@expo/vector-icons/Ionicons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import BotaoCabecalho from '../components/BotaoCabecalho';
import DockTabBar from '../components/DockTabBar';
import Logo from '../components/Logo';
import DetalheAnuncio from '../screens/feira/DetalheAnuncio';
import DetalhePreco from '../screens/feira/DetalhePreco';
import ListaFeira from '../screens/feira/Feira';
import FormAnuncio from '../screens/feira/FormAnuncio';
import FormPreco from '../screens/feira/FormPreco';
import FormLancamento from '../screens/financeiro/FormLancamento';
import ResumoFinanceiro from '../screens/financeiro/ResumoFinanceiro';
import Painel from '../screens/inicio/Painel';
import Perfil from '../screens/inicio/Perfil';
import DetalheAnimal from '../screens/rebanho/DetalheAnimal';
import FormAnimal from '../screens/rebanho/FormAnimal';
import FormManejo from '../screens/rebanho/FormManejo';
import FormPesagem from '../screens/rebanho/FormPesagem';
import ListaAnimais from '../screens/rebanho/ListaAnimais';
import DetalhePlantio from '../screens/roca/DetalhePlantio';
import FormAtividade from '../screens/roca/FormAtividade';
import FormPlantio from '../screens/roca/FormPlantio';
import ListaPlantios from '../screens/roca/ListaPlantios';
import { itemDe } from '../utils/precos';
import { opcoesPilha } from './opcoesPilha';

// Rotas e params: "Contratos compartilhados" do plano (nomes exatos). Cada módulo tem sua pilha
// de telas em src/screens/.

const Inicio = createNativeStackNavigator();
const Rebanho = createNativeStackNavigator();
const Roca = createNativeStackNavigator();
const Financeiro = createNativeStackNavigator();
const Feira = createNativeStackNavigator();
const Abas = createBottomTabNavigator();

function LogoCabecalho() {
  return <Logo variante="recorte" altura={28} />;
}

function InicioStack() {
  return (
    <Inicio.Navigator screenOptions={opcoesPilha}>
      <Inicio.Screen
        name="Painel"
        component={Painel}
        options={({ navigation }) => ({
          // "Pill header" da spec §16: logo pequena à esquerda, Perfil à direita.
          title: '',
          headerLeft: LogoCabecalho,
          headerLeftBackgroundVisible: false,
          headerRight: () => (
            <BotaoCabecalho
              icone="person-circle-outline"
              rotulo="Perfil"
              aoPressionar={() => navigation.navigate('Perfil')}
            />
          ),
        })}
      />
      <Inicio.Screen name="Perfil" component={Perfil} options={{ title: 'Perfil' }} />
    </Inicio.Navigator>
  );
}

function RebanhoStack() {
  return (
    <Rebanho.Navigator screenOptions={opcoesPilha}>
      <Rebanho.Screen name="ListaAnimais" component={ListaAnimais} options={{ title: 'Rebanho' }} />
      <Rebanho.Screen name="DetalheAnimal" component={DetalheAnimal} options={{ title: 'Animal' }} />
      <Rebanho.Screen
        name="FormAnimal"
        component={FormAnimal}
        options={({ route }) => ({ title: route.params?.id ? 'Editar animal' : 'Novo animal' })}
      />
      <Rebanho.Screen
        name="FormManejo"
        component={FormManejo}
        options={({ route }) => ({ title: route.params?.id ? 'Editar manejo' : 'Novo manejo' })}
      />
      <Rebanho.Screen
        name="FormPesagem"
        component={FormPesagem}
        options={({ route }) => ({ title: route.params?.id ? 'Editar pesagem' : 'Nova pesagem' })}
      />
    </Rebanho.Navigator>
  );
}

function RocaStack() {
  return (
    <Roca.Navigator screenOptions={opcoesPilha}>
      <Roca.Screen name="ListaPlantios" component={ListaPlantios} options={{ title: 'Roça' }} />
      <Roca.Screen name="DetalhePlantio" component={DetalhePlantio} options={{ title: 'Plantio' }} />
      <Roca.Screen
        name="FormPlantio"
        component={FormPlantio}
        options={({ route }) => ({ title: route.params?.id ? 'Editar plantio' : 'Novo plantio' })}
      />
      <Roca.Screen
        name="FormAtividade"
        component={FormAtividade}
        options={({ route }) => ({ title: route.params?.id ? 'Editar atividade' : 'Nova atividade' })}
      />
    </Roca.Navigator>
  );
}

function FinanceiroStack() {
  return (
    <Financeiro.Navigator screenOptions={opcoesPilha}>
      <Financeiro.Screen
        name="ResumoFinanceiro"
        component={ResumoFinanceiro}
        options={{ title: 'Financeiro' }}
      />
      <Financeiro.Screen
        name="FormLancamento"
        component={FormLancamento}
        options={{ title: 'Lançamento' }}
      />
    </Financeiro.Navigator>
  );
}

function FeiraStack() {
  return (
    <Feira.Navigator screenOptions={opcoesPilha}>
      <Feira.Screen name="Feira" component={ListaFeira} options={{ title: 'Feira' }} />
      <Feira.Screen name="DetalheAnuncio" component={DetalheAnuncio} options={{ title: 'Anúncio' }} />
      <Feira.Screen
        name="DetalhePreco"
        component={DetalhePreco}
        options={({ route }) => ({
          title: itemDe(route.params?.pesquisa, route.params?.item)?.rotulo ?? 'Preço',
        })}
      />
      <Feira.Screen
        name="FormPreco"
        component={FormPreco}
        options={({ route }) => ({ title: route.params?.id ? 'Editar preço' : 'Registrar preço' })}
      />
      <Feira.Screen
        name="FormAnuncio"
        component={FormAnuncio}
        options={({ route }) => ({ title: route.params?.id ? 'Editar anúncio' : 'Novo anúncio' })}
      />
    </Feira.Navigator>
  );
}

// Ícone da aba: contorno quando inativa, preenchido quando ativa (o DockTabBar passa focused/color/size).
function IconeAba({ nome, focused, color, size }) {
  return <Ionicons name={focused ? nome : `${nome}-outline`} color={color} size={size} />;
}

const opcoesAba = (title, icone) => ({
  title,
  tabBarIcon: (props) => <IconeAba nome={icone} {...props} />,
});

const renderizarDock = (props) => <DockTabBar {...props} />;

export default function AppTabs() {
  return (
    <Abas.Navigator tabBar={renderizarDock} screenOptions={{ headerShown: false }}>
      <Abas.Screen
        name="InicioTab"
        component={InicioStack}
        options={opcoesAba('Início', 'home')}
      />
      <Abas.Screen
        name="RebanhoTab"
        component={RebanhoStack}
        options={opcoesAba('Rebanho', 'paw')}
      />
      <Abas.Screen
        name="RocaTab"
        component={RocaStack}
        options={opcoesAba('Roça', 'leaf')}
      />
      <Abas.Screen
        name="FinanceiroTab"
        component={FinanceiroStack}
        options={opcoesAba('Financeiro', 'wallet')}
      />
      <Abas.Screen
        name="FeiraTab"
        component={FeiraStack}
        options={opcoesAba('Feira', 'storefront')}
      />
    </Abas.Navigator>
  );
}
