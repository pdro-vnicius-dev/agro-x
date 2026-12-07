import { normalizarWhatsapp, linkWhatsapp } from '../../src/utils/whatsapp';

describe('whatsapp', () => {
  test('normalizarWhatsapp', () => {
    expect(normalizarWhatsapp('(87) 99999-1234')).toBe('5587999991234');
    expect(normalizarWhatsapp('87 3874-1234')).toBe('558738741234');
    expect(normalizarWhatsapp('+55 87 99999-1234')).toBe('5587999991234');
    expect(normalizarWhatsapp('99999-1234')).toBeNull();
  });
  test('linkWhatsapp', () => {
    expect(linkWhatsapp('5587999991234', 'Olá, vi seu anúncio'))
      .toBe('https://wa.me/5587999991234?text=Ol%C3%A1%2C%20vi%20seu%20an%C3%BAncio');
  });
});
