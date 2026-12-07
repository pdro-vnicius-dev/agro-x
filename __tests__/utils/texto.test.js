import { normalizarTexto } from '../../src/utils/texto';

test('normalizarTexto', () => {
  expect(normalizarTexto('  Vacina  Raiva ')).toBe('vacina raiva');
  expect(normalizarTexto('Clostridiose Polivalente É')).toBe('clostridiose polivalente e');
});
