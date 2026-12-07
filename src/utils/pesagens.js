import { diasEntre } from './datas';

export function ganhoMedioDiario(pesagens) {
  if (!pesagens || pesagens.length < 2) return null;
  const ord = [...pesagens].sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : 0));
  const primeira = ord[0];
  const ultima = ord[ord.length - 1];
  const dias = diasEntre(primeira.data, ultima.data);
  if (dias === 0) return null;
  return Math.round(((ultima.pesoKg - primeira.pesoKg) / dias) * 1000) / 1000;
}
