// Design system "Liquid Glass · Areia Clara" — tokens da spec §16
// (docs/specs/2026-12-07-agro-x-design.md) e de docs/design/referencia-liquid-glass.html.
// Este é o ÚNICO arquivo do app com valores de cor literais: telas e componentes importam daqui.

// Tabela de tokens da spec §16 — chaves e valores exatos.
export const cores = {
  verde: '#2F9E41',
  verdeClaro: '#34B54A',
  vermelho: '#CD191E',
  areia50: '#FAF8F4',
  areia100: '#F6F2EA',
  areia200: '#EFE9DE',
  areia300: '#E5DDD0',
  trilha: '#E8E2D5',
  texto: '#1C1B18',
  textoSecundario: '#6E6A61',
  textoTerciario: '#9B968B',
  divisor: 'rgba(60,50,35,0.07)',
  branco: '#FFFFFF',
};

// '#RRGGBB' + opacidade → 'rgba(r,g,b,a)'. Ex.: fundo do badge = comOpacidade(cores.verde, 0.1).
export function comOpacidade(hex, opacidade) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${opacidade})`;
}

// Gradientes prontos para espalhar no <LinearGradient {...gradienteX} />.
// A referência usa 145°; no RN a diagonal canto-a-canto é a aproximação.
export const gradienteFundo = {
  colors: [cores.branco, cores.areia100, cores.areia200],
  locations: [0, 0.52, 1],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

export const gradienteVidro = {
  colors: ['rgba(255,255,255,0.84)', 'rgba(255,255,255,0.58)'],
  start: { x: 0, y: 0 },
  end: { x: 1, y: 1 },
};

// Bordas especulares do vidro (luz vindo do alto à esquerda).
export const bordasVidro = {
  topo: 'rgba(255,255,255,0.96)',
  esquerda: 'rgba(255,255,255,0.88)',
  direitaBaixo: 'rgba(218,210,196,0.48)',
};

// Estilo pronto com as bordas especulares (cartões, pills de vidro, dock).
export const bordaVidro = {
  borderWidth: 1,
  borderTopColor: bordasVidro.topo,
  borderLeftColor: bordasVidro.esquerda,
  borderRightColor: bordasVidro.direitaBaixo,
  borderBottomColor: bordasVidro.direitaBaixo,
};

// Sombra da spec (props clássicas + elevation no Android). Só em superfícies OPACAS:
// no Android a sombra de elevation aparece através de fundos translúcidos.
export const sombra = {
  shadowColor: 'rgb(60,50,35)',
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.06,
  shadowRadius: 22,
  elevation: 2,
};

// Sombra do vidro com os valores da referência (--glass-shadow, camadas externas).
// boxShadow (New Architecture, Android 9+) é desenhado só por fora da caixa,
// então não escurece o vidro translúcido.
export const sombraVidro = {
  boxShadow: '0px 20px 44px -12px rgba(60,50,35,0.06), 0px 4px 14px -2px rgba(60,50,35,0.03)',
};

// Brilho verde do botão primário (mesma sombra do preenchimento verde da referência).
export const sombraPrimaria = {
  boxShadow: '0px 2px 10px rgba(47,158,65,0.25)',
};

// Superfícies translúcidas sobre o fundo areia (valores da referência).
export const superficies = {
  bloco: 'rgba(255,255,255,0.6)', // KPI tile e trilho do seletor (bg-white/60)
  campo: 'rgba(255,255,255,0.75)', // inputs
  pill: 'rgba(255,255,255,0.65)', // botão secundário e linhas de lista (--pill-surface)
  pillPressionada: 'rgba(255,255,255,0.92)', // --pill-hover
};

// Orbes estáticos do FundoTela (spec §16).
export const orbes = {
  areia: 'rgba(234,224,208,0.75)',
  verde: 'rgba(228,239,230,0.42)',
  rosado: 'rgba(245,228,228,0.36)',
};

export const raio = { card: 28, bloco: 16, pill: 999 };

export const espaco = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };

// RN não sintetiza pesos para fontes customizadas: use sempre a família, nunca fontWeight.
export const fonte = {
  regular: 'Inter_400Regular',
  medio: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
};

export const tamanho = {
  legenda: 10,
  eyebrow: 11,
  pequeno: 13,
  normal: 15,
  cabecalho: 17,
  titulo: 22,
  kpi: 20,
};

// Ao pressionar: botões encolhem 0.97 (spec); cartões grandes 0.98 para não "pular".
export const escalaPressionado = { botao: 0.97, cartao: 0.98 };

// Estilos de texto prontos (fonte + tamanho + cor).
export const tipografia = {
  titulo: {
    fontFamily: fonte.semibold,
    fontSize: tamanho.titulo,
    letterSpacing: -0.2,
    color: cores.texto,
  },
  corpo: {
    fontFamily: fonte.regular,
    fontSize: tamanho.normal,
    color: cores.texto,
  },
  apoio: {
    fontFamily: fonte.regular,
    fontSize: tamanho.pequeno,
    color: cores.textoSecundario,
  },
};

// Espaço inferior que as telas dentro das abas reservam para o dock flutuante:
// dock ~64 + 20 de distância da borda + 16 de folga (o inset do sistema é somado à parte).
export const ALTURA_DOCK = 100;
