import { normalizarTexto } from './texto';

// Regras puras das telas do Rebanho: filtro/busca/ordem da lista, badge de alerta por animal e
// a conversão formulário ⇄ documento `animais` (spec §7).

// Valor do chip "Todas" no filtro de espécie.
export const TODAS = 'todas';

// Rótulo de uma lista {valor, rotulo} das constantes; valor desconhecido aparece como veio.
export function rotuloDe(lista, valor) {
  if (valor == null) return '';
  return lista.find((opcao) => opcao.valor === valor)?.rotulo ?? String(valor);
}

const pedacos = (brinco) => normalizarTexto(brinco).match(/\d+|\D+/g) ?? [];
const ehNumero = (pedaco) => pedaco.charCodeAt(0) >= 48 && pedaco.charCodeAt(0) <= 57;

// Ordem "natural" de brincos: '2' antes de '10', 'A-2' antes de 'a-10'. Sem Intl, para dar o
// mesmo resultado no Hermes e no Jest.
export function compararBrinco(a, b) {
  const x = pedacos(a);
  const y = pedacos(b);
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    if (x[i] === y[i]) continue;
    if (ehNumero(x[i]) && ehNumero(y[i])) {
      const diferenca = Number(x[i]) - Number(y[i]);
      if (diferenca !== 0) return diferenca;
      return x[i].length - y[i].length; // '12' antes de '012'
    }
    return x[i] < y[i] ? -1 : 1;
  }
  return x.length - y.length;
}

// Lista da tela: status (padrão ativo), espécie (ou TODAS) e busca por brinco/nome, ordenada
// por brinco. Devolve lista nova.
export function filtrarAnimais(animais, { busca = '', especie = TODAS, status = 'ativo' } = {}) {
  const termo = normalizarTexto(busca);
  return animais
    .filter(
      (a) =>
        a.status === status &&
        (especie === TODAS || a.especie === especie) &&
        (!termo ||
          normalizarTexto(a.brinco).includes(termo) ||
          normalizarTexto(a.nome).includes(termo)),
    )
    .sort((a, b) => compararBrinco(a.brinco, b.brinco));
}

// Badge de cada animal a partir de calcularAlertas: { [animalId]: { tipo, quantidade } }.
// Atrasado tem prioridade (vermelho = exige ação); só sem atraso mostra as próximas.
export function alertaPorAnimal({ atrasados, proximos }) {
  const porAnimal = {};
  const contar = (lista, tipo) => {
    for (const { animalId } of lista) {
      const atual = porAnimal[animalId];
      if (!atual) porAnimal[animalId] = { tipo, quantidade: 1 };
      else if (atual.tipo === tipo) atual.quantidade += 1;
    }
  };
  contar(atrasados, 'atrasado');
  contar(proximos, 'proximo');
  return porAnimal;
}

const vazio = (texto) => !String(texto ?? '').trim();
const textoOuNulo = (texto) => String(texto ?? '').trim() || null;

// Mesmo formato de validacao.js: { campo: mensagem } só com o que falta; {} = tudo certo.
export function validarAnimal({ brinco, sexo }) {
  const erros = {};
  if (vazio(brinco)) erros.brinco = 'Informe o brinco.';
  if (!sexo) erros.sexo = 'Escolha o sexo.';
  return erros;
}

// Formulário → documento `animais` (sem uid/datas: o serviço põe). Opcionais vazios viram null
// para que a edição também apague o valor antigo. temFoto: true se veio foto nova; na criação
// sem foto, false; na edição sem foto nova, fica fora (o update mantém o valor salvo).
export function montarAnimal(valores, { edicao = false, fotoNova = false } = {}) {
  const brinco = String(valores.brinco ?? '').trim();
  if (!brinco) throw new Error('Animal sem brinco: valide o formulário antes de salvar.');

  const animal = {
    brinco,
    nome: textoOuNulo(valores.nome),
    especie: valores.especie,
    raca: textoOuNulo(valores.raca),
    sexo: valores.sexo,
    nascimento: valores.nascimento || null,
    status: valores.status,
    previsaoParto: valores.sexo === 'femea' ? valores.previsaoParto || null : null,
    obs: textoOuNulo(valores.obs),
  };
  if (fotoNova) animal.temFoto = true;
  else if (!edicao) animal.temFoto = false;
  return animal;
}

// Documento salvo (ou nada, se é novo) → valores do formulário.
export function valoresIniciaisAnimal(animal) {
  return {
    brinco: animal?.brinco ?? '',
    nome: animal?.nome ?? '',
    especie: animal?.especie ?? 'caprino',
    raca: animal?.raca ?? '',
    sexo: animal?.sexo ?? null,
    nascimento: animal?.nascimento ?? null,
    status: animal?.status ?? 'ativo',
    previsaoParto: animal?.previsaoParto ?? null,
    obs: animal?.obs ?? '',
  };
}
