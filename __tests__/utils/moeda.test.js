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
  test('formatarMoeda', () => {
    expect(formatarMoeda(123456)).toBe('R$ 1.234,56');
    expect(formatarMoeda(5)).toBe('R$ 0,05');
    expect(formatarMoeda(-1200)).toBe('-R$ 12,00');
  });
});
