import { normalizarTexto } from './texto';
import { somarDias } from './datas';

const JANELA_DIAS = 7;

export function chaveSerie({ animalId, tipo, produto }) {
  if (tipo === 'vermifugo') return `${animalId}|vermifugo`;
  return `${animalId}|${tipo}|${normalizarTexto(produto)}`;
}

function vence(a, b) {
  // true se `a` e mais recente que `b` (empate: maior proximaData; '' < qualquer data)
  if (a.data !== b.data) return a.data > b.data;
  return (a.proximaData || '') > (b.proximaData || '');
}

export function calcularAlertas(manejos, animais, hoje) {
  const ativos = new Map();
  for (const animal of animais) {
    if (animal.status === 'ativo') ativos.set(animal.id, animal);
  }

  const vencedores = new Map();
  for (const manejo of manejos) {
    if (!ativos.has(manejo.animalId)) continue;
    const chave = chaveSerie(manejo);
    const atual = vencedores.get(chave);
    if (!atual || vence(manejo, atual)) vencedores.set(chave, manejo);
  }

  const limite = somarDias(hoje, JANELA_DIAS);
  const atrasados = [];
  const proximos = [];
  for (const manejo of vencedores.values()) {
    if (!manejo.proximaData) continue;
    const alerta = {
      animalId: manejo.animalId,
      brinco: ativos.get(manejo.animalId).brinco,
      tipo: manejo.tipo,
      produto: manejo.produto,
      proximaData: manejo.proximaData,
    };
    if (manejo.proximaData < hoje) atrasados.push(alerta);
    else if (manejo.proximaData <= limite) proximos.push(alerta);
  }

  const porData = (x, y) => (x.proximaData < y.proximaData ? -1 : x.proximaData > y.proximaData ? 1 : 0);
  return { atrasados: atrasados.sort(porData), proximos: proximos.sort(porData) };
}
