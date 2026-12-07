import { parseDinheiro } from './numeros';

export function paraCentavos(texto) {
  const n = parseDinheiro(texto);
  if (n === null) return null;
  const centavos = Math.round(n * 100);
  return centavos > 0 ? centavos : null;
}

export function formatarMoeda(centavos) {
  const negativo = centavos < 0;
  const abs = Math.abs(Math.round(centavos));
  const reais = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const cents = String(abs % 100).padStart(2, '0');
  return `${negativo ? '-' : ''}R$ ${reais},${cents}`;
}
