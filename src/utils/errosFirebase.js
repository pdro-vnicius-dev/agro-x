const PADRAO = 'Algo deu errado. Tente novamente.';

const MENSAGENS = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
  unavailable: 'Sem conexão com a internet.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente de novo.',
  'permission-denied': 'Você não tem permissão para isso.',
  // Do app (AuthContext.atualizarPerfil), não do Firebase.
  'perfil/nao-carregado': 'Seu perfil ainda não carregou. Confira a internet e tente de novo.',
};

export function mensagemErro(erro) {
  return (erro && MENSAGENS[erro.code]) || PADRAO;
}
