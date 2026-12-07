import { parseDecimal } from '../../src/utils/numeros';

describe('parseDecimal', () => {
  test('formatos', () => {
    expect(parseDecimal('12,5')).toBe(12.5);
    expect(parseDecimal('1.234,5')).toBe(1234.5);
    expect(parseDecimal('12.5')).toBe(12.5);
  });
  test('inválidos', () => {
    expect(parseDecimal('')).toBeNull();
    expect(parseDecimal('abc')).toBeNull();
  });
});
