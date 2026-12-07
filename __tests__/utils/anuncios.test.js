import { TODAS } from '../../src/utils/animais';
import {
  ABA_MEUS,
  ABA_TODOS,
  estadoGateWhatsapp,
  filtrarAnuncios,
  mensagemWhatsapp,
  montarAnuncio,
  precoParaCentavos,
  rotuloPreco,
  subtituloAnuncio,
  validarAnuncio,
  valoresIniciaisAnuncio,
} from '../../src/utils/anuncios';

describe('precoParaCentavos (R17)', () => {
    test('ponto de milhar pt-BR', () => {
      expect(precoParaCentavos('2.000')).toBe(200000);
      expect(precoParaCentavos('1.234,56')).toBe(123456);
      expect(precoParaCentavos('12.5')).toBe(1250);
    });

  test('aceita 0 como 0 centavos', () => {
    expect(precoParaCentavos('0')).toBe(0);
    expect(precoParaCentavos('0,00')).toBe(0);
  });
  test('em branco vale 0 (A combinar)', () => {
    expect(precoParaCentavos('')).toBe(0);
    expect(precoParaCentavos('   ')).toBe(0);
    expect(precoParaCentavos(undefined)).toBe(0);
  });
  test('converte reais em centavos inteiros', () => {
    expect(precoParaCentavos('12,50')).toBe(1250);
    expect(precoParaCentavos('1.234,56')).toBe(123456);
    expect(precoParaCentavos('10')).toBe(1000);
    expect(precoParaCentavos('0,29')).toBe(29);
  });
  test('texto inválido ou negativo vira null', () => {
    expect(precoParaCentavos('abc')).toBeNull();
    expect(precoParaCentavos('-5')).toBeNull();
  });
});

describe('rotuloPreco', () => {
  test('zero é "A combinar"', () => {
    expect(rotuloPreco(0, 'kg')).toBe('A combinar');
  });
  test('preço com unidade', () => {
    expect(rotuloPreco(123456, 'kg')).toBe('R$ 1.234,56 / kg');
  });
  test('sem unidade mostra só o preço', () => {
    expect(rotuloPreco(1000, '')).toBe('R$ 10,00');
    expect(rotuloPreco(1000, null)).toBe('R$ 10,00');
  });
});

describe('validarAnuncio', () => {
  const ok = { titulo: 'Feijão novo', preco: '10', unidade: 'kg' };
  test('completo não tem erros', () => {
    expect(validarAnuncio(ok)).toEqual({});
  });
  test('título obrigatório', () => {
    expect(validarAnuncio({ ...ok, titulo: '  ' }).titulo).toBeTruthy();
  });
  test('preço inválido', () => {
    expect(validarAnuncio({ ...ok, preco: 'abc' }).preco).toBeTruthy();
    expect(validarAnuncio({ ...ok, preco: '-1' }).preco).toBeTruthy();
  });
  test('preço 0 e em branco são válidos', () => {
    expect(validarAnuncio({ ...ok, preco: '0' })).toEqual({});
    expect(validarAnuncio({ ...ok, preco: '' })).toEqual({});
  });
});

describe('estadoGateWhatsapp (R18)', () => {
  test('perfil não carregado', () => {
    expect(estadoGateWhatsapp(null)).toBe('carregando');
    expect(estadoGateWhatsapp(undefined)).toBe('carregando');
  });
  test('perfil sem WhatsApp válido', () => {
    expect(estadoGateWhatsapp({ nome: 'A' })).toBe('sem-whatsapp');
    expect(estadoGateWhatsapp({ nome: 'A', whatsapp: '' })).toBe('sem-whatsapp');
    expect(estadoGateWhatsapp({ nome: 'A', whatsapp: '123' })).toBe('sem-whatsapp');
  });
  test('perfil com WhatsApp válido', () => {
    expect(estadoGateWhatsapp({ nome: 'A', whatsapp: '(87) 99999-1234' })).toBe('ok');
    expect(estadoGateWhatsapp({ nome: 'A', whatsapp: '5587999991234' })).toBe('ok');
  });
});

describe('montarAnuncio', () => {
  const valores = {
    titulo: '  Feijão novo ',
    categoria: 'graos',
    preco: '12,50',
    unidade: ' saco ',
    descricao: '  ',
    ativo: true,
  };
  const perfil = {
    nome: 'Maria',
    whatsapp: '(87) 99999-1234',
    municipio: 'Serra Talhada',
    propriedade: 'Sítio',
  };

  test('criar copia vendedor, whatsapp normalizado e município do perfil', () => {
    expect(montarAnuncio(valores, { perfil })).toEqual({
      titulo: 'Feijão novo',
      categoria: 'graos',
      precoCentavos: 1250,
      unidade: 'saco',
      descricao: null,
      ativo: true,
      nomeVendedor: 'Maria',
      whatsapp: '5587999991234',
      municipio: 'Serra Talhada',
    });
  });
  test('município ausente no perfil vira null', () => {
    expect(montarAnuncio(valores, { perfil: { ...perfil, municipio: '' } }).municipio).toBeNull();
  });
  test('editar não escreve campos do vendedor', () => {
    const doc = montarAnuncio({ ...valores, ativo: false }, { perfil: null, editando: true });
    expect(doc).toEqual({
      titulo: 'Feijão novo',
      categoria: 'graos',
      precoCentavos: 1250,
      unidade: 'saco',
      descricao: null,
      ativo: false,
    });
    expect(doc).not.toHaveProperty('nomeVendedor');
    expect(doc).not.toHaveProperty('whatsapp');
    expect(doc).not.toHaveProperty('municipio');
  });
  test('criar sem WhatsApp válido falha', () => {
    expect(() => montarAnuncio(valores, { perfil: { nome: 'M', whatsapp: '' } })).toThrow();
    expect(() => montarAnuncio(valores, { perfil: null })).toThrow();
  });
  test('preço inválido falha (valide antes)', () => {
    expect(() => montarAnuncio({ ...valores, preco: 'x' }, { perfil })).toThrow();
  });
});

describe('valoresIniciaisAnuncio', () => {
  test('novo: ativo true, categoria padrão, preço vazio', () => {
    expect(valoresIniciaisAnuncio(null)).toEqual({
      titulo: '',
      categoria: 'animais',
      preco: '',
      unidade: '',
      descricao: '',
      ativo: true,
    });
  });
  test('edição: preço em reais com vírgula; 0 vira vazio', () => {
    const base = { titulo: 'T', categoria: 'frutas', unidade: 'kg', descricao: 'd', ativo: false };
    expect(valoresIniciaisAnuncio({ ...base, precoCentavos: 1250 })).toMatchObject({
      preco: '12,50',
      ativo: false,
      categoria: 'frutas',
    });
    expect(valoresIniciaisAnuncio({ ...base, precoCentavos: 0 }).preco).toBe('');
  });
});

describe('filtrarAnuncios', () => {
  const lista = [
    { id: '1', uid: 'a', titulo: 'Feijão', categoria: 'graos', ativo: true },
    { id: '2', uid: 'b', titulo: 'Bezerro Nelore', categoria: 'animais', ativo: true },
    { id: '3', uid: 'a', titulo: 'Milho seco', categoria: 'graos', ativo: false },
    { id: '4', uid: 'b', titulo: 'Queijo', categoria: 'laticinios', ativo: false },
  ];
  const ids = (r) => r.map((x) => x.id);

  test('Todos mostra só ativos', () => {
    expect(ids(filtrarAnuncios(lista, { aba: ABA_TODOS }))).toEqual(['1', '2']);
  });
  test('Meus mostra os do usuário, inclusive inativos', () => {
    expect(ids(filtrarAnuncios(lista, { aba: ABA_MEUS, uid: 'a' }))).toEqual(['1', '3']);
  });
  test('busca por título ignora acento e caixa', () => {
    expect(ids(filtrarAnuncios(lista, { aba: ABA_TODOS, busca: 'feijao' }))).toEqual(['1']);
    expect(ids(filtrarAnuncios(lista, { aba: ABA_TODOS, busca: 'NELORE' }))).toEqual(['2']);
  });
  test('categoria', () => {
    expect(ids(filtrarAnuncios(lista, { aba: ABA_MEUS, uid: 'a', categoria: 'graos' }))).toEqual([
      '1',
      '3',
    ]);
    expect(ids(filtrarAnuncios(lista, { aba: ABA_TODOS, categoria: 'animais' }))).toEqual(['2']);
    expect(ids(filtrarAnuncios(lista, { aba: ABA_TODOS, categoria: TODAS }))).toEqual(['1', '2']);
  });
  test('não altera a lista original', () => {
    const copia = [...lista];
    filtrarAnuncios(lista, { aba: ABA_TODOS });
    expect(lista).toEqual(copia);
  });
});

describe('subtituloAnuncio', () => {
  test('preço, município e vendedor; omite o que falta', () => {
    expect(
      subtituloAnuncio({
        precoCentavos: 1250,
        unidade: 'kg',
        municipio: 'Serra Talhada',
        nomeVendedor: 'Maria',
      }),
    ).toBe('R$ 12,50 / kg · Serra Talhada · Maria');
    expect(subtituloAnuncio({ precoCentavos: 0, unidade: 'kg', nomeVendedor: 'Maria' })).toBe(
      'A combinar · Maria',
    );
  });
});

describe('mensagemWhatsapp', () => {
  test('texto com o título do anúncio', () => {
    expect(mensagemWhatsapp('Feijão novo')).toBe('Olá! Vi seu anúncio "Feijão novo" no AGRO X.');
  });
});
