import { calcularAlertas, chaveSerie } from './alertas';

// Regras puras das telas de manejo sanitário: validação, conversão formulário ⇄ documento
// `manejos` (spec §7) e o destaque de série atrasada (spec §8, regra 6).

const vazio = (texto) => !String(texto ?? '').trim();

// Mesmo formato de validacao.js: { campo: mensagem } só com o que falta; {} = tudo certo.
export function validarManejo({ tipo, produto, data }) {
  const erros = {};
  if (!tipo) erros.tipo = 'Escolha o tipo.';
  if (vazio(produto)) erros.produto = 'Informe o produto.';
  if (!data) erros.data = 'Informe a data.';
  return erros;
}

// Formulário → documento `manejos` (sem uid/datas de controle: o serviço põe). Próxima data em
// branco vira null, para a edição também apagar a antiga (sem ela a série fica encerrada).
export function montarManejo(valores, animalId) {
  const produto = String(valores.produto ?? '').trim();
  if (!produto) throw new Error('Manejo sem produto: valide o formulário antes de salvar.');
  return {
    animalId,
    tipo: valores.tipo,
    produto,
    data: valores.data,
    proximaData: valores.proximaData || null,
  };
}

// Documento salvo (ou nada, se é novo) → valores do formulário. `hoje` = data padrão do novo.
export function valoresIniciaisManejo(manejo, hoje) {
  return {
    tipo: manejo?.tipo ?? 'vacina',
    produto: manejo?.produto ?? '',
    data: manejo?.data ?? hoje,
    proximaData: manejo?.proximaData ?? null,
  };
}

// `manejo` é a dose mais recente de uma série que está atrasada? Usa calcularAlertas com o
// animal (animal vendido/morto não gera alerta). Doses antigas de uma série já renovada, ou
// substituída por outra mais nova, não ficam destacadas.
export function manejoAtrasado(manejo, manejos, animal, hoje) {
  if (!manejo.proximaData) return false;
  const chave = chaveSerie(manejo);
  const { atrasados } = calcularAlertas(manejos, [animal], hoje);
  const alerta = atrasados.find((a) => chaveSerie(a) === chave);
  if (!alerta || alerta.proximaData !== manejo.proximaData) return false;
  return manejos.every((m) => chaveSerie(m) !== chave || m.data <= manejo.data);
}
