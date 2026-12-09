import { paraCentavos, formatarMoeda } from '../../src/utils/moeda';

describe('moeda', () => {
  test('paraCentavos', () => {
    expect(paraCentavos('12,50')).toBe(1250);
    expect(paraCentavos('12')).toBe(1200);
    expect(paraCentavos('0,1')).toBe(10);
    expect(paraCentavos('1.234,56')).toBe(123456);
    expect(paraCentavos('0')).toBeNull();
    expect(paraCentavos('-5')).toBeNull();
    expect(paraCentavos('')).toBeNull();
  });
  test('paraCentavos: ponto como separador de milhar (pt-BR)', () => {
    expect(paraCentavos('1.500')).toBe(150000);
    expect(paraCentavos('12.500')).toBe(1250000);
    expect(paraCentavos('1.234')).toBe(123400);
    expect(paraCentavos('1.234.567')).toBe(123456700);
    expect(paraCentavos('1.234.567,89')).toBe(123456789);
    expect(paraCentavos('12.5')).toBe(1250);
    expect(paraCentavos('0.5')).toBe(50);
  });
  test('formatarMoeda', () => {
    expect(formatarMoeda(123456)).toBe('R$ 1.234,56');
    expect(formatarMoeda(5)).toBe('R$ 0,05');
    expect(formatarMoeda(-1200)).toBe('-R$ 12,00');
  });
});
