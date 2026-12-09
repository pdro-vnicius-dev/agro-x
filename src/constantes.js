// Listas de opções {valor, rotulo}. `valor` é o que vai para o Firestore; `rotulo` é o texto da tela.

export const ESPECIES = [
  { valor: 'caprino', rotulo: 'Caprino' },
  { valor: 'ovino', rotulo: 'Ovino' },
  { valor: 'bovino', rotulo: 'Bovino' },
  { valor: 'outro', rotulo: 'Outro' },
];

export const SEXOS = [
  { valor: 'macho', rotulo: 'Macho' },
  { valor: 'femea', rotulo: 'Fêmea' },
];

export const STATUS_ANIMAL = [
  { valor: 'ativo', rotulo: 'Ativo' },
  { valor: 'vendido', rotulo: 'Vendido' },
  { valor: 'morto', rotulo: 'Morto' },
];

export const TIPOS_MANEJO = [
  { valor: 'vacina', rotulo: 'Vacina' },
  { valor: 'vermifugo', rotulo: 'Vermífugo' },
  { valor: 'medicamento', rotulo: 'Medicamento' },
];

export const STATUS_PLANTIO = [
  { valor: 'planejado', rotulo: 'Planejado' },
  { valor: 'plantado', rotulo: 'Plantado' },
  { valor: 'colhido', rotulo: 'Colhido' },
];

export const TIPOS_ATIVIDADE = [
  { valor: 'preparo', rotulo: 'Preparo do solo' },
  { valor: 'plantio', rotulo: 'Plantio' },
  { valor: 'adubacao', rotulo: 'Adubação' },
  { valor: 'irrigacao', rotulo: 'Irrigação' },
  { valor: 'defensivo', rotulo: 'Defensivo' },
  { valor: 'colheita', rotulo: 'Colheita' },
  { valor: 'outro', rotulo: 'Outro' },
];

export const ORIGENS = [
  { valor: 'rebanho', rotulo: 'Rebanho' },
  { valor: 'roca', rotulo: 'Roça' },
  { valor: 'geral', rotulo: 'Geral' },
];

export const CATEGORIAS_ANUNCIO = [
  { valor: 'animais', rotulo: 'Animais' },
  { valor: 'graos', rotulo: 'Grãos' },
  { valor: 'hortalicas', rotulo: 'Hortaliças' },
  { valor: 'frutas', rotulo: 'Frutas' },
  { valor: 'laticinios', rotulo: 'Laticínios' },
  { valor: 'outros', rotulo: 'Outros' },
];

const comRotuloIgual = (lista) => lista.map((valor) => ({ valor, rotulo: valor }));

export const CATEGORIAS_LANCAMENTO = {
  entrada: comRotuloIgual(['Venda de animal', 'Venda de produção', 'Leite', 'Outros']),
  saida: comRotuloIgual(['Ração', 'Vacina/remédio', 'Semente', 'Adubo', 'Mão de obra', 'Outros']),
};

// Pesquisa de preços da turma (PDF "Temática do Aplicativo"): catálogo fixo, na ordem do PDF.
// A unidade é fixa por item, para a média e a variação compararem coisas iguais.
// Uma entrada é [valor, rótulo] ou [valor, rótulo, palavras]; `palavras` são as frases que
// identificam o item no título de um anúncio (sem elas vale o rótulo).
const itensPreco = (unidade, lista) =>
  lista.map(([valor, rotulo, palavras]) => ({ valor, rotulo, unidade, ...(palavras ? { palavras } : {}) }));

export const PESQUISAS_PRECO = [
  {
    valor: 'animais',
    rotulo: 'Animais',
    titulo: 'Animais da feira do gado',
    local: 'Feira do gado',
    periodo: 'semanal',
    itens: itensPreco('cabeça', [
      ['gabiru', 'Gabiru', ['gabiru']],
      ['vaca-de-leite', 'Vaca de leite', ['vaca de leite', 'vaca leiteira']],
      ['gado-nelore', 'Gado nelore', ['nelore']],
    ]),
  },
  {
    valor: 'hortalicas',
    rotulo: 'Hortaliças',
    titulo: 'Hortaliças',
    local: 'Verdurões e feira pública',
    periodo: 'mensal',
    itens: [
      ...itensPreco('kg', [
        ['cebola-branca', 'Cebola branca', ['cebola branca', 'cebola']],
        ['cebola-roxa', 'Cebola roxa', ['cebola roxa']],
        ['batata-doce', 'Batata doce', ['batata doce', 'batata']],
        ['jerimum', 'Jerimum'],
      ]),
      ...itensPreco('pé', [['alface', 'Alface']]),
      ...itensPreco('kg', [
        ['pimentao', 'Pimentão'],
        ['pimentinha', 'Pimentinha', ['pimentinha', 'pimenta']],
        ['macaxeira', 'Macaxeira', ['macaxeira', 'mandioca', 'aipim']],
      ]),
      ...itensPreco('molho', [['coentro', 'Coentro', ['coentro', 'cheiro verde']]]),
      ...itensPreco('kg', [
        ['tomate', 'Tomate'],
        ['tomate-cereja', 'Tomate cereja', ['tomate cereja']],
        ['abobora', 'Abóbora'],
      ]),
    ],
  },
  {
    valor: 'frutas',
    rotulo: 'Frutas',
    titulo: 'Frutas',
    local: 'Verdurões e feira pública',
    periodo: 'mensal',
    itens: itensPreco('kg', [
      ['maracuja', 'Maracujá'],
      ['goiaba', 'Goiaba'],
      ['laranja', 'Laranja'],
      ['limao-comum', 'Limão comum', ['limao']],
      ['banana', 'Banana'],
      ['manga', 'Manga'],
      ['acerola', 'Acerola'],
      ['umbu', 'Umbu'],
      ['caju', 'Caju'],
      ['melancia', 'Melancia'],
    ]),
  },
  {
    valor: 'graos',
    rotulo: 'Grãos',
    titulo: 'Grãos para alimentação animal',
    local: null,
    periodo: 'semanal',
    itens: itensPreco('kg', [
      ['arroz', 'Arroz'],
      ['feijao-de-corda', 'Feijão de corda', ['feijao de corda', 'feijao verde', 'macassar']],
      ['feijao-preto', 'Feijão preto', ['feijao preto']],
      ['fava', 'Fava'],
      ['milho', 'Milho'],
      ['gergelim', 'Gergelim'],
    ]),
  },
  {
    valor: 'laticinios',
    rotulo: 'Leite',
    titulo: 'Leite e derivados',
    local: null,
    periodo: 'mensal',
    itens: [
      ...itensPreco('litro', [['leite', 'Leite']]),
      ...itensPreco('kg', [
        ['queijo-coalho', 'Queijo coalho', ['queijo coalho', 'queijo de coalho', 'coalho']],
        ['queijo-mussarela', 'Queijo mussarela', ['mussarela', 'mucarela']],
      ]),
      ...itensPreco('unidade', [
        ['requeijao', 'Requeijão'],
        ['margarina', 'Margarina'],
        ['doce-de-leite', 'Doce de leite'],
        ['creme-de-leite', 'Creme de leite'],
      ]),
    ],
  },
  {
    valor: 'outros',
    rotulo: 'Outros',
    titulo: 'Outros produtos da roça',
    local: null,
    periodo: 'mensal',
    itens: itensPreco('kg', [
      ['mel', 'Mel'],
      ['rapadura', 'Rapadura'],
      ['farinha-de-mandioca', 'Farinha de mandioca', ['farinha de mandioca', 'farinha']],
      ['goma', 'Goma de mandioca', ['goma', 'tapioca']],
      ['castanha-de-caju', 'Castanha de caju', ['castanha de caju', 'castanha']],
    ]),
  },
];
