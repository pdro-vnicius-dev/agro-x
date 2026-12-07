import { ganhoMedioDiario } from '../../src/utils/pesagens';

describe('ganhoMedioDiario', () => {
  it('usa primeira e última pesagem por data', () => {
    expect(ganhoMedioDiario([
      { data: '2026-12-01', pesoKg: 26 },
      { data: '2026-11-01', pesoKg: 20 },
    ])).toBe(0.2);
  });
  it('null com menos de duas pesagens', () => {
    expect(ganhoMedioDiario([{ data: '2026-12-01', pesoKg: 26 }])).toBeNull();
    expect(ganhoMedioDiario([])).toBeNull();
  });
  it('null com mesma data', () => {
    expect(ganhoMedioDiario([
      { data: '2026-12-01', pesoKg: 26 },
      { data: '2026-12-01', pesoKg: 27 },
    ])).toBeNull();
  });
  it('não muta a entrada', () => {
    const p = [{ data: '2026-12-01', pesoKg: 26 }, { data: '2026-11-01', pesoKg: 20 }];
    ganhoMedioDiario(p);
    expect(p[0].data).toBe('2026-12-01');
  });
});
