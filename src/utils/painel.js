import { somarDias, mesISO } from './datas';

export function contarAnimais(animais) {
  const porEspecie = {};
  let total = 0;
  for (const a of animais) {
    if (a.status !== 'ativo') continue;
    total += 1;
    porEspecie[a.especie] = (porEspecie[a.especie] || 0) + 1;
  }
  return { total, porEspecie };
}

function naJanela(data, hoje, dias) {
  return !!data && data >= hoje && data <= somarDias(hoje, dias);
}

export function partosProximos(animais, hoje, dias = 30) {
  return animais
    .filter((a) => a.sexo === 'femea' && a.status === 'ativo' && naJanela(a.previsaoParto, hoje, dias))
    .sort((x, y) => (x.previsaoParto < y.previsaoParto ? -1 : x.previsaoParto > y.previsaoParto ? 1 : 0));
}

export function colheitasProximas(plantios, hoje, dias = 30) {
  return plantios
    .filter((p) => p.status !== 'colhido' && naJanela(p.previsaoColheita, hoje, dias))
    .sort((x, y) => (x.previsaoColheita < y.previsaoColheita ? -1 : x.previsaoColheita > y.previsaoColheita ? 1 : 0));
}

export function resumoMes(lancamentos, mes) {
  let entradas = 0;
  let saidas = 0;
  for (const l of lancamentos) {
    if (!l.data || mesISO(l.data) !== mes) continue;
    if (l.tipo === 'entrada') entradas += l.valorCentavos;
    else if (l.tipo === 'saida') saidas += l.valorCentavos;
  }
  return { entradas, saidas, saldo: entradas - saidas };
}

export function ordenarPorData(itens, campo = 'data', desc = true) {
  const com = itens.filter((i) => i[campo] != null);
  const sem = itens.filter((i) => i[campo] == null);
  com.sort((x, y) => {
    const r = x[campo] < y[campo] ? -1 : x[campo] > y[campo] ? 1 : 0;
    return desc ? -r : r;
  });
  return [...com, ...sem];
}
