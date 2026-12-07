import { StyleSheet, Text, View } from 'react-native';

import Tela from '../components/Tela';
import Vazio from '../components/Vazio';
import { tipografia } from '../theme';

// Lugar das telas que ainda não existem: a rota já está registrada (contratos do plano) e a
// task que construir a tela só troca o componente na pilha.
export default function EmBreve() {
  return (
    <Tela>
      <View style={styles.centro}>
        <Text style={[tipografia.titulo, styles.titulo]}>Em breve</Text>
        <Vazio icone="construct-outline" mensagem="Esta parte do AGRO X ainda está sendo construída." />
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  centro: {
    flex: 1,
    justifyContent: 'center',
  },
  titulo: {
    textAlign: 'center',
  },
});
