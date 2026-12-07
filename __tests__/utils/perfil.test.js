import { alteracoesPerfil, perfilPadrao, prepararPerfil } from '../../src/utils/perfil';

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

describe('alteracoesPerfil', () => {
  const CARREGADO = {
    uid: 'u1',
    nome: 'Maria',
    propriedade: 'Sítio Boa Vista',
    municipio: 'Ouricuri',
    whatsapp: '5587999991234',
  };
  const FORMULARIO = {
    nome: 'Maria',
    propriedade: 'Sítio Boa Vista',
    municipio: 'Ouricuri',
    whatsapp: '(87) 99999-1234',
  };

  test('sem perfil carregado não há o que salvar com segurança', () => {
    expect(alteracoesPerfil(null, FORMULARIO)).toBeNull();
    expect(alteracoesPerfil(undefined, { nome: 'Maria' })).toBeNull();
  });
  test('formulário igual ao carregado (WhatsApp formatado, espaços) não muda nada', () => {
    expect(alteracoesPerfil(CARREGADO, FORMULARIO)).toEqual({});
    expect(alteracoesPerfil(CARREGADO, { ...FORMULARIO, nome: ' Maria ' })).toEqual({});
  });
  test('só os campos alterados vão para o merge', () => {
    expect(alteracoesPerfil(CARREGADO, { ...FORMULARIO, municipio: 'Araripina' })).toEqual({
      municipio: 'Araripina',
    });
    expect(alteracoesPerfil(CARREGADO, { ...FORMULARIO, whatsapp: '' })).toEqual({ whatsapp: '' });
  });
  test('campo ausente no perfil carregado conta como vazio', () => {
    expect(alteracoesPerfil({ nome: 'Maria' }, { nome: 'Maria', municipio: '' })).toEqual({});
    expect(alteracoesPerfil({ nome: 'Maria' }, { nome: 'Maria', municipio: 'Exu' })).toEqual({
      municipio: 'Exu',
    });
  });
});
