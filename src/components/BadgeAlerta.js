import { cores } from '../theme';
import BadgeStatus from './BadgeStatus';

// Doses atrasadas = vermelho (atenção). Próximas = neutro: ainda não é problema,
// e o vermelho fica reservado para o que exige ação.
const TIPOS = {
  atrasado: { cor: cores.vermelho, singular: 'dose atrasada', plural: 'doses atrasadas' },
  proximo: { cor: cores.textoSecundario, singular: 'dose próxima', plural: 'doses próximas' },
};

export default function BadgeAlerta({ quantidade, tipo }) {
  if (!quantidade || quantidade <= 0) return null;
  const t = TIPOS[tipo] ?? TIPOS.atrasado;
  return <BadgeStatus cor={t.cor} texto={`${quantidade} ${quantidade === 1 ? t.singular : t.plural}`} />;
}
