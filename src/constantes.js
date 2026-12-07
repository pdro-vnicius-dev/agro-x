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
