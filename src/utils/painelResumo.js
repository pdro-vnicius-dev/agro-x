import { ESPECIES } from '../constantes';
import { calcularAlertas } from './alertas';
import { colheitasProximas, contarAnimais, partosProximos, resumoMes } from './painel';
import { mesISO } from './datas';

// Plural por espécie (os rótulos de ESPECIES estão no singular, com inicial maiúscula).
const PLURAIS = { caprino: 'caprinos', ovino: 'ovinos', bovino: 'bovinos', outro: 'outros' };

// { caprino: 12, ovino: 3 } → "12 caprinos · 3 ovinos" (na ordem de ESPECIES).
export function textoEspecies(porEspecie) {
  return ESPECIES.filter((e) => porEspecie[e.valor] > 0)
    .map((e) => {
      const n = porEspecie[e.valor];
      return `${n} ${n === 1 ? e.rotulo.toLowerCase() : PLURAIS[e.valor]}`;
    })
    .join(' · ');
}

// Reúne os números e as listas do Painel a partir das quatro coleções.
export function montarPainel({ animais, manejos, plantios, lancamentos, hoje }) {
  const { total, porEspecie } = contarAnimais(animais);
  const { atrasados, proximos } = calcularAlertas(manejos, animais, hoje);
  return {
    animais: { total, subtitulo: textoEspecies(porEspecie) },
    atrasados,
    proximos,
    partos: partosProximos(animais, hoje).length,
    colheitas: colheitasProximas(plantios, hoje).length,
    saldoMes: resumoMes(lancamentos, mesISO(hoje)).saldo,
  };
}
