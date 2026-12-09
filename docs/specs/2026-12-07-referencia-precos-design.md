# Referência de preços na Feira — design

Complementa `docs/specs/2026-12-07-pesquisa-precos-design.md` (a pesquisa de preços). Data: 07/12/2026,
véspera da apresentação (08/12/2026).

## 1. Intenção

O Pedro quer usar a pesquisa de preços como referência para o que é vendido na Feira:

- **manter um teto** de preço para os produtos e o gado anunciados;
- **mostrar gráficos de valorização** desses produtos dentro do marketplace;
- achar o produto **por palavra-chave na busca**, sem o vendedor ter de escolher nada a mais.

## 2. Decisões do Pedro (palavras dele)

- Frutas e Outros também têm pesquisa: "devem ter sim por kg e o tipo do produto".
- O vínculo anúncio ↔ produto "funcione por palavra chave na busca".
- "decida o resto da melhor maneira": tudo abaixo que não está nesta seção é decisão minha (§3–§9).
- Depois da primeira versão, as duas decisões que deixei em aberto (margem do teto e selo para produto
  achado em outra categoria) também ficaram comigo: "Decida esses dois" (§3).

## 3. Teto (decisão minha)

- **Teto = média do período mais recente com registro + 10% de margem** (`MARGEM_TETO_PERCENTUAL`,
  arredondado ao centavo). A média é o preço que a lista de Preços já mostra
  (`resumoItem(...).mediaCentavos`). Sem margem, metade de quem vende a preço justo ficaria "acima do
  teto" por definição; um teto é o máximo razoável, não o preço típico. O cartão mostra o teto e, em
  apoio, a média e a margem.
- **Selo só para produto da própria categoria do anúncio.** Quando o título casa com um item de outra
  pesquisa (ex.: "Milho verde" em Hortaliças cai no milho em grão), o cartão mostra o teto e o
  gráfico, sem selo, com o aviso "Achado na pesquisa de {pesquisa}: confira se é o mesmo produto."
  A categoria foi escolhida pelo vendedor; o casamento fora dela é menos certo, e um selo vermelho
  errado acusa em público um vendedor honesto.
- O teto **avisa, nunca bloqueia**. Bloquear travaria um animal de raça registrada (que vale mais) e,
  com poucos registros, um teto errado travaria um vendedor honesto. Além disso as regras do Firestore
  não conseguem calcular média de outra coleção: um bloqueio só existiria no app.
- **Situação do anúncio em relação ao teto** (`situacaoTeto`), nesta ordem:
  1. sem preço na pesquisa → `sem-teto` (mostra "Sem preço na pesquisa ainda");
  2. produto achado fora da categoria do anúncio → `outra-categoria` (mostra o teto e o aviso acima,
     sem selo);
  3. anúncio "A combinar" (preço 0) → `a-combinar` (mostra só o teto, sem selo);
  4. unidade do anúncio preenchida e diferente da unidade do produto → `unidade-diferente` (mostra o
     teto e "O anúncio usa outra unidade.", sem selo);
  5. preço > teto → `acima`, com o percentual acima do teto (1 casa decimal); senão → `dentro`.
- Unidade vazia no anúncio conta como a unidade do produto. Comparação de unidade: `normalizarTexto`,
  sem "s" final, com equivalências `quilo|kilo|quilograma|kgs → kg`, `cabeca|cab → cabeca`,
  `l|lt|litros → litro`, `pes → pe`, `un|und|unid → unidade`.
- Selos: "Dentro do teto" em `cores.verde`; "Acima do teto · +N,N%" em `cores.vermelho`
  (componente `BadgeStatus` que já existe).

## 4. Catálogo: Frutas e Outros (decisão minha sobre a forma; "por kg" é do Pedro)

- Listas **fixas**, como as outras pesquisas (a lista digitada ficou para depois: mexeria no
  formulário de preço, na lista e nos testes na véspera da apresentação).
- As frutas que o PDF pôs em Hortaliças **passam para Frutas**, em kg (a banana deixa de ser por
  dúzia), para a goiaba não existir em dois lugares. Ainda não há registros desses itens.
- Ordem das pesquisas: Animais, Hortaliças, Frutas, Grãos, Leite, Outros.

| Pesquisa | valor | titulo | local | periodo | itens (todos em kg) |
|---|---|---|---|---|---|
| Frutas | `frutas` | Frutas | Verdurões e feira pública | mensal | maracuja Maracujá, goiaba Goiaba, laranja Laranja, limao-comum Limão comum, banana Banana, manga Manga, acerola Acerola, umbu Umbu, caju Caju, melancia Melancia |
| Outros | `outros` | Outros produtos da roça | null | mensal | mel Mel, rapadura Rapadura, farinha-de-mandioca Farinha de mandioca, goma Goma de mandioca, castanha-de-caju Castanha de caju |

Hortaliças fica com 12 itens: cebola-branca, cebola-roxa, batata-doce, jerimum, alface (pé), pimentao,
pimentinha, macaxeira, coentro (molho), tomate, tomate-cereja, abobora.

Os valores de pesquisa (`frutas`, `outros`) são iguais aos valores de `CATEGORIAS_ANUNCIO`, como já
acontece com `animais`, `graos`, `hortalicas` e `laticinios`.

## 5. Palavras-chave (decisão minha sobre a forma; "por palavra-chave" é do Pedro)

- Cada item do catálogo pode ter `palavras`: frases que o identificam num texto. Sem `palavras`, vale
  o próprio rótulo. As frases que levam ao item errado (ex.: "gado" sozinho) ficam de fora.
- **Texto → palavras**: `normalizarTexto` (minúsculas, sem acento), tudo que não é letra/número vira
  espaço, e cada palavra com mais de 3 letras perde o "s" final ("mangas" → "manga"). A mesma conta
  vale para as frases do catálogo.
- **Casamento**: uma frase casa quando suas palavras aparecem **seguidas** no texto. Pontuação = número
  de letras da frase (a mais específica vence: "doce de leite" ganha de "leite"). Empate → o item que
  vem primeiro no catálogo.
- **Ordem de busca**: primeiro a pesquisa da categoria (anúncio de Animais procura em Animais); se
  nada casar lá, todas as pesquisas. Sem categoria (busca com "Todas"), todas.
- O vínculo **não é gravado** no anúncio: é calculado do título na hora. Anúncios antigos ganham a
  referência sem migração, e editar o título atualiza o produto.

Frases por item (além do rótulo, quando o rótulo serve):

| item | palavras |
|---|---|
| gabiru | gabiru |
| vaca-de-leite | vaca de leite, vaca leiteira |
| gado-nelore | nelore |
| cebola-branca | cebola branca, cebola |
| cebola-roxa | cebola roxa |
| batata-doce | batata doce, batata |
| pimentinha | pimentinha, pimenta |
| macaxeira | macaxeira, mandioca, aipim |
| coentro | coentro, cheiro verde |
| tomate-cereja | tomate cereja |
| limao-comum | limao |
| feijao-de-corda | feijao de corda, feijao verde, macassar |
| feijao-preto | feijao preto |
| queijo-coalho | queijo coalho, queijo de coalho, coalho |
| queijo-mussarela | mussarela, mucarela |
| farinha-de-mandioca | farinha de mandioca, farinha |
| goma | goma, tapioca |
| castanha-de-caju | castanha de caju, castanha |

Os demais itens usam só o rótulo (ex.: "Jerimum", "Milho", "Doce de leite").

## 6. Onde aparece (decisão minha)

1. **Detalhe do anúncio**: cartão "Preço de referência" logo abaixo do cartão principal, só quando o
   título casa com um produto. Mostra a pesquisa (eyebrow), o produto, "Teto: R$ X / unidade", a linha
   "Média da pesquisa R$ Y + 10%", o selo da §3 (ou o aviso de outra categoria), a variação
   (`textoVariacao`) e o gráfico `GraficoBarras` (últimos 8 períodos, "R$ / unidade").
   Botão "Ver pesquisa" abre `DetalhePreco` do produto.
2. **Formulário do anúncio**: abaixo do campo de preço, uma linha que acompanha o título, a categoria,
   o preço e a unidade digitados: "Teto da pesquisa (Gado nelore): R$ 3.465,00 / cabeça" (média
   R$ 3.150,00 + 10%); acima do teto, e só com produto da própria categoria, a linha fica vermelha:
   "Acima do teto da pesquisa (Gado nelore): R$ 3.465,00 / cabeça". Não impede salvar.
3. **Busca da Feira (Anúncios)**: quando o texto buscado casa com um produto (com a categoria do filtro,
   se houver), aparece acima da lista um cartão "Referência da pesquisa · {produto}" com o teto e a
   variação (ou "Sem preço na pesquisa ainda"). Tocar abre `DetalhePreco` (onde está o gráfico).

Os três usam o mesmo hook, que lê `precos` com a mesma consulta do `DetalhePreco`
(`publica: true`, `where pesquisa ==`, sem índice novo) e só assina quando há produto.

## 7. Regras do Firestore

`precoValido()` passa a aceitar `pesquisa in ['animais','hortalicas','frutas','graos','laticinios','outros']`.
Publicar no console só com o OK do Pedro, como da outra vez.

## 8. Fora do escopo

- Bloquear anúncio acima do teto.
- Selo de teto nos cartões da lista da Feira.
- Tipo de produto digitado (lista aberta) e edição de palavras-chave no app.
- Gravar o produto no documento do anúncio.

## 9. Testes e verificação

- Testes só de utils (convenção do projeto): catálogo, palavras, casamento, situação do teto, textos.
- Telas conferidas no preview web pelo controlador.
- Dados de exemplo: depois de publicadas as regras, um preço de Manga (Frutas) para a busca "manga"
  ter referência. Os anúncios de exemplo que já existem ("Feijão de corda novo", "Macaxeira") ganham
  referência sozinhos.
