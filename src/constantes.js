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
const itensPreco = (unidade, lista) => lista.map(([valor, rotulo]) => ({ valor, rotulo, unidade }));

export const PESQUISAS_PRECO = [
  {
    valor: 'animais',
    rotulo: 'Animais',
    titulo: 'Animais da feira do gado',
    local: 'Feira do gado',
    periodo: 'semanal',
    itens: itensPreco('cabeça', [
      ['gabiru', 'Gabiru'],
      ['vaca-de-leite', 'Vaca de leite'],
      ['gado-nelore', 'Gado nelore'],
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
        ['cebola-branca', 'Cebola branca'],
        ['cebola-roxa', 'Cebola roxa'],
        ['batata-doce', 'Batata doce'],
        ['jerimum', 'Jerimum'],
        ['maracuja', 'Maracujá'],
      ]),
      ...itensPreco('pé', [['alface', 'Alface']]),
      ...itensPreco('kg', [
        ['pimentao', 'Pimentão'],
        ['pimentinha', 'Pimentinha'],
        ['limao-comum', 'Limão comum'],
        ['goiaba', 'Goiaba'],
        ['laranja', 'Laranja'],
        ['macaxeira', 'Macaxeira'],
      ]),
      ...itensPreco('molho', [['coentro', 'Coentro']]),
      ...itensPreco('dúzia', [['banana', 'Banana']]),
      ...itensPreco('kg', [
        ['tomate', 'Tomate'],
        ['tomate-cereja', 'Tomate cereja'],
        ['abobora', 'Abóbora'],
      ]),
    ],
  },
  {
    valor: 'graos',
    rotulo: 'Grãos',
    titulo: 'Grãos para alimentação animal',
    local: null,
    periodo: 'semanal',
    itens: itensPreco('kg', [
      ['arroz', 'Arroz'],
      ['feijao-de-corda', 'Feijão de corda'],
      ['feijao-preto', 'Feijão preto'],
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
        ['queijo-coalho', 'Queijo coalho'],
        ['queijo-mussarela', 'Queijo mussarela'],
      ]),
      ...itensPreco('unidade', [
        ['requeijao', 'Requeijão'],
        ['margarina', 'Margarina'],
        ['doce-de-leite', 'Doce de leite'],
        ['creme-de-leite', 'Creme de leite'],
      ]),
    ],
  },
];
