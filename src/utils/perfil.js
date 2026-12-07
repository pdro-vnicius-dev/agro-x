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
