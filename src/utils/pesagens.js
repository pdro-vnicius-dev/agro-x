import { diasEntre } from './datas';
import { parseDecimal } from './numeros';
import { ordenarPorData } from './painel';

export function ganhoMedioDiario(pesagens) {
  if (!pesagens || pesagens.length < 2) return null;
  const ord = [...pesagens].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
  const primeira = ord[0];
  const ultima = ord[ord.length - 1];
  const dias = diasEntre(primeira.data, ultima.data);
  if (dias === 0) return null;
  return Math.round(((ultima.pesoKg - primeira.pesoKg) / dias) * 1000) / 1000;
}

// Regras puras das telas de pesagem: validação, conversão formulário ⇄ documento `pesagens`
// (spec §7) e os dados do gráfico de peso.

const MAXIMO_NO_GRAFICO = 8;

// Mesmo formato de validacao.js: { campo: mensagem } só com o que falta; {} = tudo certo.
export function validarPesagem({ data, peso }) {
  const erros = {};
  if (!data) erros.data = 'Informe a data.';
  const kg = parseDecimal(peso);
  if (kg === null || kg <= 0) erros.peso = 'Informe o peso em kg, maior que zero.';
  return erros;
}

// Formulário → documento `pesagens` (sem uid/datas de controle: o serviço põe).
export function montarPesagem(valores, animalId) {
  const pesoKg = parseDecimal(valores.peso);
  if (pesoKg === null || pesoKg <= 0) {
    throw new Error('Pesagem sem peso válido: valide o formulário antes de salvar.');
  }
  return { animalId, data: valores.data, pesoKg };
}

// Documento salvo (ou nada, se é novo) → valores do formulário. `hoje` = data padrão do novo.
export function valoresIniciaisPesagem(pesagem, hoje) {
  return {
    data: pesagem?.data ?? hoje,
    peso: pesagem ? String(pesagem.pesoKg).replace('.', ',') : '',
  };
}

// 32.5 → "32,5 kg".
export function formatarPeso(pesoKg) {
  return `${String(pesoKg).replace('.', ',')} kg`;
}

// Últimas 8 pesagens, da mais antiga para a mais nova, no formato do GraficoBarras
// ({ rotulo: 'DD/MM', valor: kg }).
export function dadosGraficoPeso(pesagens) {
  return ordenarPorData(pesagens, 'data', false)
    .slice(-MAXIMO_NO_GRAFICO)
    .map(({ data, pesoKg }) => {
      const [, mes, dia] = data.split('-');
      return { rotulo: `${dia}/${mes}`, valor: pesoKg };
    });
}

// "Ganho médio: 250 g/dia". Sem 2 pesagens em dias diferentes não há como calcular.
export function textoGanhoMedio(pesagens) {
  const ganho = ganhoMedioDiario(pesagens);
  if (ganho === null) return 'Ganho médio: precisa de 2 pesagens em dias diferentes';
  return `Ganho médio: ${Math.round(ganho * 1000)} g/dia`;
}
