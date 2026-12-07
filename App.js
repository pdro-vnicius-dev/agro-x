// Importa cada peso pelo subcaminho: o índice do pacote embutiria os 18 pesos (~6 MB) no APK.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from '@expo-google-fonts/inter/useFonts';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { variavelAusente } from './src/config/ambiente';
import ConfigAusente from './src/screens/ConfigAusente';

// O .env é lido no build do bundle: basta conferir uma vez.
const AUSENTE = variavelAusente();

export default function App() {
  const [fontesProntas, erroFontes] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  // Espera a Inter carregar; se falhar, segue com a fonte do sistema em vez de travar.
  if (!fontesProntas && !erroFontes) return null;

  if (AUSENTE) {
    return (
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <ConfigAusente nome={AUSENTE} />
      </SafeAreaProvider>
    );
  }

  // require (e não import): com o .env incompleto o Firebase nem chega a ser carregado. No Metro,
  // um módulo que lança ao carregar é erro fatal — o try/catch de quem importou não o pega.
  const AppRaiz = require('./src/navigation/AppRaiz').default;
  return (
    <>
      <StatusBar style="dark" />
      <AppRaiz />
    </>
  );
}
