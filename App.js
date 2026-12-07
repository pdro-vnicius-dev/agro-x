// Importa cada peso pelo subcaminho: o índice do pacote embutiria os 18 pesos (~6 MB) no APK.
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { useFonts } from '@expo-google-fonts/inter/useFonts';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import CatalogoComponentes from './src/screens/CatalogoComponentes';

export default function App() {
  const [fontesProntas, erroFontes] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  // Espera a Inter carregar; se falhar, segue com a fonte do sistema em vez de travar.
  if (!fontesProntas && !erroFontes) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <CatalogoComponentes />
    </SafeAreaProvider>
  );
}
