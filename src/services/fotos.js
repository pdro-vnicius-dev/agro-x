import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

// Foto do animal (spec §8.11): galeria → JPEG de 300px de largura, compressão 0.5, em base64
// (~30 KB), gravada depois em fotosAnimais/{animalId}. Nada de Firebase Storage.
const LARGURA_FOTO = 300;
const COMPRESSAO = 0.5;

// Abre a galeria (não precisa pedir permissão) e devolve o base64 da foto reduzida, ou null se
// a pessoa cancelou. Erros de leitura/redução sobem para a tela avisar.
export async function escolherFotoAnimal() {
  const escolha = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (escolha.canceled || !escolha.assets?.length) return null;

  // API contextual do SDK 58 (manipulateAsync está obsoleto). A altura sai da proporção.
  const contexto = ImageManipulator.manipulate(escolha.assets[0].uri);
  try {
    contexto.resize({ width: LARGURA_FOTO });
    const imagem = await contexto.renderAsync();
    try {
      const resultado = await imagem.saveAsync({
        format: SaveFormat.JPEG,
        compress: COMPRESSAO,
        base64: true,
      });
      if (!resultado.base64) throw new Error('A foto reduzida veio sem base64.');
      return resultado.base64;
    } finally {
      imagem.release();
    }
  } finally {
    contexto.release();
  }
}

// Fonte para <Image source={...}> a partir do base64 salvo.
export const fonteFoto = (base64) => ({ uri: `data:image/jpeg;base64,${base64}` });
