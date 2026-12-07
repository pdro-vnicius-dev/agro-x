import {
  temErros,
  validarCadastro,
  validarEmail,
  validarLogin,
  validarPerfil,
} from '../../src/utils/validacao';

const CADASTRO_OK = {
  nome: 'Maria',
  propriedade: 'Sítio Boa Vista',
  municipio: 'Ouricuri',
  whatsapp: '(87) 99999-1234',
  email: 'maria@exemplo.com',
  senha: 'segredo',
  confirmacao: 'segredo',
};

describe('validarEmail', () => {
  test('vazio e formato', () => {
    expect(validarEmail('')).toBe('Informe o e-mail.');
    expect(validarEmail('   ')).toBe('Informe o e-mail.');
    expect(validarEmail(undefined)).toBe('Informe o e-mail.');
    expect(validarEmail('maria')).toBe('E-mail inválido.');
    expect(validarEmail('maria@exemplo')).toBe('E-mail inválido.');
    expect(validarEmail(' maria@exemplo.com ')).toBeNull();
  });
});

describe('validarLogin', () => {
  test('exige e-mail e senha', () => {
    expect(validarLogin({ email: '', senha: '' })).toEqual({
      email: 'Informe o e-mail.',
      senha: 'Informe a senha.',
    });
    expect(validarLogin({ email: 'maria@exemplo.com', senha: '123' })).toEqual({});
  });
});

describe('validarPerfil', () => {
  test('nome obrigatório', () => {
    expect(validarPerfil({ nome: '  ', whatsapp: '' })).toEqual({ nome: 'Informe seu nome.' });
  });
  test('WhatsApp opcional, mas válido se preenchido', () => {
    expect(validarPerfil({ nome: 'Maria', whatsapp: '' })).toEqual({});
    expect(validarPerfil({ nome: 'Maria', whatsapp: '5587999991234' })).toEqual({});
    expect(validarPerfil({ nome: 'Maria', whatsapp: '99999-1234' }).whatsapp).toMatch(
      /^WhatsApp inválido/,
    );
  });
});

describe('validarCadastro', () => {
  test('dados completos passam', () => {
    expect(validarCadastro(CADASTRO_OK)).toEqual({});
    expect(temErros(validarCadastro(CADASTRO_OK))).toBe(false);
  });
  test('nome e e-mail vazios', () => {
    const erros = validarCadastro({ ...CADASTRO_OK, nome: '', email: '' });
    expect(erros.nome).toBe('Informe seu nome.');
    expect(erros.email).toBe('Informe o e-mail.');
  });
  test('senha curta', () => {
    const erros = validarCadastro({ ...CADASTRO_OK, senha: '12345', confirmacao: '12345' });
    expect(erros).toEqual({ senha: 'A senha precisa ter pelo menos 6 caracteres.' });
  });
  test('senhas diferentes', () => {
    const erros = validarCadastro({ ...CADASTRO_OK, confirmacao: 'outra-senha' });
    expect(erros).toEqual({ confirmacao: 'As senhas não conferem.' });
  });
  test('WhatsApp inválido', () => {
    const erros = validarCadastro({ ...CADASTRO_OK, whatsapp: '1234' });
    expect(Object.keys(erros)).toEqual(['whatsapp']);
    expect(temErros(erros)).toBe(true);
  });
});
