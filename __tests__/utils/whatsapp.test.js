import { formatarWhatsapp, normalizarWhatsapp, linkWhatsapp } from '../../src/utils/whatsapp';

describe('whatsapp', () => {
  test('normalizarWhatsapp', () => {
    expect(normalizarWhatsapp('(87) 99999-1234')).toBe('5587999991234');
    expect(normalizarWhatsapp('87 3874-1234')).toBe('558738741234');
    expect(normalizarWhatsapp('+55 87 99999-1234')).toBe('5587999991234');
    expect(normalizarWhatsapp('99999-1234')).toBeNull();
  });
  test('formatarWhatsapp', () => {
    expect(formatarWhatsapp('5587999991234')).toBe('(87) 99999-1234');
    expect(formatarWhatsapp('558738741234')).toBe('(87) 3874-1234');
    expect(formatarWhatsapp('87999991234')).toBe('(87) 99999-1234');
    expect(normalizarWhatsapp(formatarWhatsapp('5587999991234'))).toBe('5587999991234');
    expect(formatarWhatsapp('')).toBe('');
    expect(formatarWhatsapp(undefined)).toBe('');
    expect(formatarWhatsapp('1234')).toBe('1234');
  });
  test('linkWhatsapp', () => {
    expect(linkWhatsapp('5587999991234', 'Olá, vi seu anúncio'))
      .toBe('https://wa.me/5587999991234?text=Ol%C3%A1%2C%20vi%20seu%20an%C3%BAncio');
  });
});
