import {
  MARGEM_TETO_PERCENTUAL,
  palavrasDoTexto,
  encontrarProduto,
  situacaoTeto,
  tetoDaMedia,
  textoTeto,
  textoSituacao,
} from '../../src/utils/referenciaPreco';

describe('palavrasDoTexto', () => {
  test('separa, normaliza e tira o s final', () => {
    expect(palavrasDoTexto('Mangas Tommy, 20kg!')).toEqual(['manga', 'tommy', '20kg']);
    expect(palavrasDoTexto('Feijão-de-corda')).toEqual(['feijao', 'de', 'corda']);
  });
  test('palavra curta não perde nada; vazio dá lista vazia', () => {
    expect(palavrasDoTexto('mel')).toEqual(['mel']);
    expect(palavrasDoTexto('')).toEqual([]);
  });
  test('plural em -ões vira -ão', () => {
    expect(palavrasDoTexto('Limões e pimentões')).toEqual(['limao', 'e', 'pimentao']);
  });
});

describe('encontrarProduto', () => {
  const achou = (pesquisa, item) => ({ pesquisa, item });
  test('acha dentro da categoria', () => {
    expect(encontrarProduto('Garrote nelore 18 meses', 'animais')).toEqual(achou('animais', 'gado-nelore'));
    expect(encontrarProduto('Vaca leiteira parida', 'animais')).toEqual(achou('animais', 'vaca-de-leite'));
    expect(encontrarProduto('Doce de leite caseiro', 'laticinios')).toEqual(achou('laticinios', 'doce-de-leite'));
    expect(encontrarProduto('Leite de vaca', 'laticinios')).toEqual(achou('laticinios', 'leite'));
    expect(encontrarProduto('Cebola roxa', 'hortalicas')).toEqual(achou('hortalicas', 'cebola-roxa'));
    expect(encontrarProduto('Cebolas', 'hortalicas')).toEqual(achou('hortalicas', 'cebola-branca'));
    expect(encontrarProduto('Mangas tommy', 'frutas')).toEqual(achou('frutas', 'manga'));
    expect(encontrarProduto('Farinha de mandioca', 'outros')).toEqual(achou('outros', 'farinha-de-mandioca'));
  });
  test('o rótulo do catálogo conta como frase além das palavras', () => {
    expect(encontrarProduto('Goma de mandioca')).toEqual(achou('outros', 'goma'));
    expect(encontrarProduto('Goma de mandioca', 'outros')).toEqual(achou('outros', 'goma'));
  });
  test('plurais em -ões acham o produto', () => {
    expect(encontrarProduto('Limões', 'frutas')).toEqual(achou('frutas', 'limao-comum'));
    expect(encontrarProduto('Pimentões verdes', 'hortalicas')).toEqual(achou('hortalicas', 'pimentao'));
  });
  test('cai para todas as pesquisas quando nada casa na categoria', () => {
    expect(encontrarProduto('Queijo de coalho', 'outros')).toEqual(achou('laticinios', 'queijo-coalho'));
    expect(encontrarProduto('nelore')).toEqual(achou('animais', 'gado-nelore'));
    expect(encontrarProduto('manga', 'todas')).toEqual(achou('frutas', 'manga'));
  });
  test('empate fica com o primeiro do catálogo', () => {
    expect(encontrarProduto('Milho e arroz', 'graos')).toEqual(achou('graos', 'arroz'));
  });
  test('palavra inteira e sem casamento', () => {
    expect(encontrarProduto('Cajuína', 'outros')).toBeNull();
    expect(encontrarProduto('Mangaba')).toBeNull();
    expect(encontrarProduto('Trator usado', 'outros')).toBeNull();
    expect(encontrarProduto('', 'animais')).toBeNull();
  });
});

describe('tetoDaMedia', () => {
  test('o teto é a média da pesquisa mais 10%, arredondado ao centavo', () => {
    expect(MARGEM_TETO_PERCENTUAL).toBe(10);
    expect(tetoDaMedia(315000)).toBe(346500);
    expect(tetoDaMedia(355)).toBe(391);
  });
  test('sem média não há teto', () => {
    expect(tetoDaMedia(null)).toBeNull();
  });
});

describe('situacaoTeto', () => {
  const teto = { tetoCentavos: 315000, unidadeItem: 'cabeça' };
  test('sem teto, a combinar e unidade diferente', () => {
    expect(situacaoTeto({ precoCentavos: 320000, unidade: '' }, { tetoCentavos: null, unidadeItem: 'cabeça' })).toEqual({ tipo: 'sem-teto' });
    expect(situacaoTeto({ precoCentavos: 0, unidade: '' }, teto)).toEqual({ tipo: 'a-combinar' });
    expect(situacaoTeto({ precoCentavos: 320000, unidade: 'kg' }, teto)).toEqual({ tipo: 'unidade-diferente' });
  });
  test('acima e dentro', () => {
    expect(situacaoTeto({ precoCentavos: 320000, unidade: '' }, teto)).toEqual({ tipo: 'acima', percentual: 1.6 });
    expect(situacaoTeto({ precoCentavos: 300000, unidade: 'Cabeças' }, teto)).toEqual({ tipo: 'dentro' });
    expect(situacaoTeto({ precoCentavos: 315000, unidade: 'cabeça' }, teto)).toEqual({ tipo: 'dentro' });
  });
  test('produto achado em outra categoria fica sem selo, mesmo a combinar', () => {
    const deOutra = { ...teto, mesmaCategoria: false };
    expect(situacaoTeto({ precoCentavos: 500000, unidade: '' }, deOutra)).toEqual({ tipo: 'outra-categoria' });
    expect(situacaoTeto({ precoCentavos: 0, unidade: '' }, deOutra)).toEqual({ tipo: 'outra-categoria' });
    expect(situacaoTeto({ precoCentavos: 500000, unidade: '' }, { ...deOutra, tetoCentavos: null })).toEqual({ tipo: 'sem-teto' });
    expect(textoSituacao({ tipo: 'outra-categoria' })).toBeNull();
  });
  test('acima por menos de 0,05% não vira selo +0,0%', () => {
    expect(situacaoTeto({ precoCentavos: 315050, unidade: '' }, teto)).toEqual({ tipo: 'dentro' });
  });
  test('equivalência de unidades', () => {
    expect(situacaoTeto({ precoCentavos: 500, unidade: 'quilo' }, { tetoCentavos: 400, unidadeItem: 'kg' })).toEqual({ tipo: 'acima', percentual: 25 });
  });
});

describe('textos', () => {
  test('textoTeto', () => {
    expect(textoTeto(315000, 'cabeça')).toBe('R$ 3.150,00 / cabeça');
  });
  test('textoSituacao', () => {
    expect(textoSituacao({ tipo: 'acima', percentual: 1.6 })).toBe('Acima do teto · +1,6%');
    expect(textoSituacao({ tipo: 'acima', percentual: 25 })).toBe('Acima do teto · +25,0%');
    expect(textoSituacao({ tipo: 'dentro' })).toBe('Dentro do teto');
    expect(textoSituacao({ tipo: 'a-combinar' })).toBeNull();
    expect(textoSituacao({ tipo: 'sem-teto' })).toBeNull();
    expect(textoSituacao({ tipo: 'unidade-diferente' })).toBeNull();
  });
});
