import { normalizarWhatsapp } from './whatsapp';

// Validações dos formulários de conta. Cada função devolve { campo: mensagem } só com os
// campos com problema — objeto vazio = tudo certo. As chaves batem com o estado das telas.

export const TAMANHO_MINIMO_SENHA = 6;

const vazio = (texto) => !String(texto ?? '').trim();

// Formato mínimo (algo@algo.algo); a palavra final é do Firebase (auth/invalid-email).
const FORMATO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarEmail(email) {
  if (vazio(email)) return 'Informe o e-mail.';
  if (!FORMATO_EMAIL.test(String(email).trim())) return 'E-mail inválido.';
  return null;
}

export function validarLogin({ email, senha }) {
  const erros = {};
  const erroEmail = validarEmail(email);
  if (erroEmail) erros.email = erroEmail;
  if (!senha) erros.senha = 'Informe a senha.';
  return erros;
}

// WhatsApp é opcional; se preenchido, precisa ter DDD + número.
export function validarPerfil({ nome, whatsapp }) {
  const erros = {};
  if (vazio(nome)) erros.nome = 'Informe seu nome.';
  if (!vazio(whatsapp) && !normalizarWhatsapp(whatsapp)) {
    erros.whatsapp = 'WhatsApp inválido. Use DDD + número, ex.: (87) 99999-1234.';
  }
  return erros;
}

export function validarCadastro(dados) {
  const { email, senha, confirmacao } = dados;
  const erros = validarPerfil(dados);
  const erroEmail = validarEmail(email);
  if (erroEmail) erros.email = erroEmail;
  if (String(senha ?? '').length < TAMANHO_MINIMO_SENHA) {
    erros.senha = `A senha precisa ter pelo menos ${TAMANHO_MINIMO_SENHA} caracteres.`;
  }
  if (senha !== confirmacao) erros.confirmacao = 'As senhas não conferem.';
  return erros;
}

export function temErros(erros) {
  return Object.keys(erros).length > 0;
}
