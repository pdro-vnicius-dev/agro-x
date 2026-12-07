import { mensagemErro } from '../../src/utils/errosFirebase';

describe('mensagemErro', () => {
  test('códigos conhecidos', () => {
    expect(mensagemErro({ code: 'auth/invalid-credential' })).toBe('E-mail ou senha incorretos.');
    expect(mensagemErro({ code: 'permission-denied' })).toBe('Você não tem permissão para isso.');
    expect(mensagemErro({ code: 'perfil/nao-carregado' })).toBe(
      'Seu perfil ainda não carregou. Confira a internet e tente de novo.',
    );
  });
  test('padrão', () => {
    expect(mensagemErro({ code: 'qualquer/coisa' })).toBe('Algo deu errado. Tente novamente.');
    expect(mensagemErro(undefined)).toBe('Algo deu errado. Tente novamente.');
  });
});
