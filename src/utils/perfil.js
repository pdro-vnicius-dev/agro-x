import { normalizarWhatsapp } from './whatsapp';

// Campos editáveis de usuarios/{uid} (spec §7). uid/criadoEm/atualizadoEm ficam com o serviço.
export const CAMPOS_PERFIL = ['nome', 'propriedade', 'municipio', 'whatsapp'];

// Perfil criado quando o documento ainda não existe e não há dados do cadastro.
export function perfilPadrao(email) {
  return {
    nome: String(email ?? '').split('@')[0],
    propriedade: '',
    municipio: '',
    whatsapp: '',
  };
}

// Mantém só os campos do perfil que vieram em `dados` (nunca e-mail/senha), sem espaços nas
// pontas, e o WhatsApp só com dígitos 55+DDD ('' se vazio ou inválido — as telas validam antes).
export function prepararPerfil(dados = {}) {
  const perfil = {};
  for (const campo of CAMPOS_PERFIL) {
    if (dados[campo] === undefined) continue;
    const texto = String(dados[campo] ?? '').trim();
    perfil[campo] = campo === 'whatsapp' ? (normalizarWhatsapp(texto) ?? '') : texto;
  }
  return perfil;
}

// O que o formulário mudou em relação ao perfil carregado, já pronto para gravar (só esses
// campos vão para o merge). Sem perfil carregado não há com o que comparar: devolve null, e a
// tela não pode salvar — gravaria campos em branco por cima de dados que ela nunca leu.
export function alteracoesPerfil(perfilCarregado, valores) {
  if (!perfilCarregado) return null;
  const alteracoes = {};
  for (const [campo, valor] of Object.entries(prepararPerfil(valores))) {
    if (valor !== (perfilCarregado[campo] ?? '')) alteracoes[campo] = valor;
  }
  return alteracoes;
}
