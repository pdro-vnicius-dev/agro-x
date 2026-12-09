const MESES = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
];

function dois(n) {
  return String(n).padStart(2, '0');
}

export function paraISO(date) {
  return `${date.getFullYear()}-${dois(date.getMonth() + 1)}-${dois(date.getDate())}`;
}

export function hojeISO() {
  return paraISO(new Date());
}

export function deISO(iso) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function somarDias(iso, dias) {
  const data = deISO(iso);
  data.setDate(data.getDate() + dias);
  return paraISO(data);
}

export function diasEntre(isoA, isoB) {
  const a = deISO(isoA);
  const b = deISO(isoB);
  const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
  const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
  return Math.round((utcB - utcA) / 86400000);
}

export function formatarData(iso) {
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

// Lê "D/M/AAAA" ou "DD/MM/AAAA" e devolve 'AAAA-MM-DD'; null se não for uma data real.
export function lerDataDigitada(texto) {
  const partes = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(texto ?? '').trim());
  if (!partes) return null;
  const iso = `${partes[3]}-${dois(partes[2])}-${dois(partes[1])}`;
  // Datas impossíveis (31/02) "rolam" para o mês seguinte e não voltam iguais.
  return paraISO(deISO(iso)) === iso ? iso : null;
}

export function mesISO(iso) {
  return iso.slice(0, 7);
}

export function formatarMes(mes) {
  const [a, m] = mes.split('-').map(Number);
  return `${MESES[m - 1]} de ${a}`;
}
