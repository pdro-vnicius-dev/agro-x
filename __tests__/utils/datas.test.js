import { paraISO, somarDias, diasEntre, formatarData, mesISO, formatarMes, hojeISO, deISO } from '../../src/utils/datas';

describe('datas', () => {
  test('paraISO usa componentes locais', () => {
    expect(paraISO(new Date(2026, 11, 7, 23, 30))).toBe('2026-12-07');
  });
  test('somarDias', () => {
    expect(somarDias('2026-12-30', 3)).toBe('2027-01-02');
  });
  test('diasEntre', () => {
    expect(diasEntre('2026-12-01', '2026-12-07')).toBe(6);
  });
  test('formatarData', () => {
    expect(formatarData('2026-12-07')).toBe('07/12/2026');
  });
  test('mesISO', () => {
    expect(mesISO('2026-12-07')).toBe('2026-12');
  });
  test('formatarMes', () => {
    expect(formatarMes('2026-12')).toBe('dezembro de 2026');
  });
  test('deISO e hojeISO', () => {
    expect(deISO('2026-12-07').getHours()).toBe(0);
    expect(hojeISO()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
