import { perfilPadrao, prepararPerfil } from '../../src/utils/perfil';

describe('perfilPadrao', () => {
  test('nome vem do e-mail', () => {
    expect(perfilPadrao('maria.silva@exemplo.com')).toEqual({
      nome: 'maria.silva',
      propriedade: '',
      municipio: '',
      whatsapp: '',
    });
    expect(perfilPadrao(null).nome).toBe('');
  });
});

describe('prepararPerfil', () => {
  test('mantém só os campos do perfil, sem espaços, com WhatsApp normalizado', () => {
    expect(
      prepararPerfil({
        nome: '  Maria ',
        propriedade: 'Sítio Boa Vista ',
        municipio: ' Ouricuri',
        whatsapp: '(87) 99999-1234',
        email: 'maria@exemplo.com',
        senha: 'segredo',
        confirmacao: 'segredo',
      }),
    ).toEqual({
      nome: 'Maria',
      propriedade: 'Sítio Boa Vista',
      municipio: 'Ouricuri',
      whatsapp: '5587999991234',
    });
  });
  test('só inclui campos presentes; WhatsApp inválido vira vazio', () => {
    expect(prepararPerfil({ nome: 'Maria' })).toEqual({ nome: 'Maria' });
    expect(prepararPerfil({ whatsapp: '123' })).toEqual({ whatsapp: '' });
    expect(prepararPerfil({ whatsapp: '' })).toEqual({ whatsapp: '' });
    expect(prepararPerfil()).toEqual({});
  });
});
