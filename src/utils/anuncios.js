import { CATEGORIAS_ANUNCIO } from '../constantes';
import { TODAS } from './animais';
import { formatarMoeda } from './moeda';
import { parseDinheiro } from './numeros';
import { normalizarTexto } from './texto';
import { normalizarWhatsapp } from './whatsapp';

// Regras puras da Feira: preço, validação, conversão formulário ⇄ documento `anuncios` (spec §7),
// porta do WhatsApp, filtro das listas e textos.

export const ABA_TODOS = 'todos';
export const ABA_MEUS = 'meus';

export const ABAS_FEIRA = [
  { valor: ABA_TODOS, rotulo: 'Todos' },
  { valor: ABA_MEUS, rotulo: 'Meus' },
];

export const FILTROS_CATEGORIA = [{ valor: TODAS, rotulo: 'Todas' }, ...CATEGORIAS_ANUNCIO];

const vazio = (texto) => !String(texto ?? '').trim();
const textoOuNulo = (texto) => String(texto ?? '').trim() || null;

// R17: preço da Feira → centavos inteiros ≥ 0. Em branco vale 0 ("A combinar") e "0" também.
// Texto inválido ou negativo → null. (paraCentavos, do Financeiro, rejeita 0 e não serve aqui.)
export function precoParaCentavos(texto) {
  if (vazio(texto)) return 0;
  const n = parseDinheiro(String(texto));
  if (n === null || n < 0) return null;
  return Math.round(n * 100);
}

// 0 → "A combinar"; 123456, "kg" → "R$ 1.234,56 / kg" (sem unidade: só o preço).
export function rotuloPreco(precoCentavos, unidade) {
  if (precoCentavos === 0) return 'A combinar';
  const preco = formatarMoeda(precoCentavos);
  return vazio(unidade) ? preco : `${preco} / ${String(unidade).trim()}`;
}

// Mesmo formato de validacao.js: { campo: mensagem } só com o que falta; {} = tudo certo.
export function validarAnuncio({ titulo, preco }) {
  const erros = {};
  if (vazio(titulo)) erros.titulo = 'Informe o título do anúncio.';
  if (precoParaCentavos(preco) === null) {
    erros.preco = 'Preço inválido. Use um valor como 12,50 ou deixe em branco para "A combinar".';
  }
  return erros;
}

// R18: 'carregando' = perfil ainda não lido (null); 'sem-whatsapp' = lido, mas sem número válido.
export function estadoGateWhatsapp(perfil) {
  if (perfil == null) return 'carregando';
  return normalizarWhatsapp(perfil.whatsapp) ? 'ok' : 'sem-whatsapp';
}

// Formulário → documento `anuncios` (sem uid/datas: o serviço põe). Ao criar, copia vendedor,
// WhatsApp (normalizado) e município do perfil; ao editar (`editando`) não toca nesses campos.
export function montarAnuncio(valores, { perfil = null, editando = false } = {}) {
  const titulo = String(valores.titulo ?? '').trim();
  const precoCentavos = precoParaCentavos(valores.preco);
  if (!titulo || precoCentavos === null) {
    throw new Error('Anúncio inválido: valide o formulário antes de salvar.');
  }
  const doc = {
    titulo,
    categoria: valores.categoria,
    precoCentavos,
    unidade: textoOuNulo(valores.unidade),
    descricao: textoOuNulo(valores.descricao),
    ativo: valores.ativo === true,
  };
  if (editando) return doc;

  const whatsapp = normalizarWhatsapp(perfil?.whatsapp);
  if (!whatsapp) throw new Error('Perfil sem WhatsApp válido: o anúncio não pode ser criado.');
  return {
    ...doc,
    nomeVendedor: perfil.nome,
    whatsapp,
    municipio: textoOuNulo(perfil.municipio),
  };
}

// Documento salvo (ou nada, se é novo) → valores do formulário. Preço 0 volta como campo vazio.
export function valoresIniciaisAnuncio(anuncio) {
  const centavos = anuncio?.precoCentavos;
  return {
    titulo: anuncio?.titulo ?? '',
    categoria: anuncio?.categoria ?? CATEGORIAS_ANUNCIO[0].valor,
    preco: centavos ? (centavos / 100).toFixed(2).replace('.', ',') : '',
    unidade: anuncio?.unidade ?? '',
    descricao: anuncio?.descricao ?? '',
    ativo: anuncio?.ativo ?? true,
  };
}

// Todos: só ativos. Meus: os do usuário, ativos ou não. Depois busca por título e categoria.
// Devolve lista nova.
export function filtrarAnuncios(anuncios, { aba, uid = null, busca = '', categoria = TODAS } = {}) {
  const termo = normalizarTexto(busca);
  const filtrados = anuncios.filter(
    (a) =>
      (aba === ABA_MEUS ? a.uid === uid : a.ativo === true) &&
      (categoria === TODAS || a.categoria === categoria) &&
      (!termo || normalizarTexto(a.titulo).includes(termo)),
  );
  // Meus não vem ordenado do Firestore: mais novos primeiro (criadoEm nulo = ainda gravando = topo).
  if (aba !== ABA_MEUS) return filtrados;
  const segundos = (a) => a.criadoEm?.seconds ?? Infinity;
  return filtrados.sort((a, b) => segundos(b) - segundos(a));
}

// "R$ 12,50 / kg · Serra Talhada · Maria" (omite o que falta).
export function subtituloAnuncio(anuncio) {
  return [rotuloPreco(anuncio.precoCentavos, anuncio.unidade), anuncio.municipio, anuncio.nomeVendedor]
    .filter(Boolean)
    .join(' · ');
}

export function mensagemWhatsapp(titulo) {
  return `Olá! Vi seu anúncio "${titulo}" no AGRO X.`;
}
