# Referência de preços na Feira — plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A pesquisa de preços vira referência na Feira: teto e gráfico de valorização no anúncio, achados por palavra-chave do título e da busca.

**Architecture:** Uma função pura casa texto com produto do catálogo por palavras-chave (`encontrarProduto`); um hook lê os preços daquela pesquisa e devolve resumo e gráfico; três telas (detalhe do anúncio, formulário do anúncio, busca da Feira) mostram o resultado. Nada novo é gravado no anúncio.

**Tech Stack:** Expo SDK 58, React Native 0.88, React Navigation 7, Firebase JS SDK 13 (Firestore), Jest (`jest-expo`). JavaScript puro.

**Spec:** `docs/specs/2026-12-07-referencia-precos-design.md` (complementa `docs/specs/2026-12-07-pesquisa-precos-design.md`).

## Global Constraints

- JavaScript puro, sem TypeScript. Navegação é React Navigation (não Expo Router).
- Testes só de utils (`__tests__/utils/`), com `jest-expo`. Antes de commitar: `npm test` e `npx expo lint` limpos.
- **Não mexer** no `src/utils/precos.js`: ele tem uma alteração não commitada do Pedro (um `TODO(human)` em `variacaoPreco`). Nunca usar `git add -A`, `git add .`, `git stash`, `git checkout -- <arquivo>` nem `git reset`. Adicionar só os arquivos da tarefa, pelo nome.
- Commits em português, no imperativo, como os anteriores ("Adiciona …"), terminando com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Não publicar regras do Firestore: o controlador publica no console com o OK do Pedro.
- Textos exatos (spec §3 e §6): "Preço de referência", "Teto: ", "Sem preço na pesquisa ainda", "Dentro do teto", "Acima do teto · +1,6%", "O anúncio usa outra unidade.", "Ver pesquisa", "Teto da pesquisa (Gado nelore): R$ 3.150,00 / cabeça", "Acima do teto da pesquisa (Gado nelore): R$ 3.150,00 / cabeça", "Referência da pesquisa · Gado nelore".
- Cores: selo/linha acima do teto `cores.vermelho`; "Dentro do teto" `cores.verde`; textos de apoio `cores.textoSecundario`. Componentes existentes: `BadgeStatus({ texto, cor })`, `CartaoVidro`, `Eyebrow`, `GraficoBarras({ dados, unidade })`, `Botao({ titulo, aoPressionar, variante, icone })`, `CartaoItem({ titulo, subtitulo, aoPressionar })`.
- Teto = `resumoItem(registros, periodo).mediaCentavos` (média do período mais recente). Avisa, nunca bloqueia salvar.

## Review Focus

1. Palavra do catálogo dentro de outra palavra ("Cajuína", "Mangaba") não pode casar; só palavras inteiras e seguidas.
2. Anúncio "A combinar" (preço 0) ou com preço inválido no formulário não pode aparecer como acima do teto.
3. Unidade do anúncio diferente da do produto (kg × cabeça) não pode ganhar selo de acima/dentro.
4. Produto sem nenhum preço na pesquisa: os três lugares mostram "Sem preço na pesquisa ainda", sem gráfico e sem erro.
5. Digitar no título do formulário não pode abrir um listener novo a cada tecla: só quando a pesquisa casada muda (a chave do `useColecao` já faz isso se os filtros forem só `pesquisa`).

---

### Task 1: Catálogo, palavras-chave, contas do teto e regras

**Files:**
- Modify: `src/constantes.js` (`PESQUISAS_PRECO`)
- Create: `src/utils/referenciaPreco.js`
- Modify: `firestore.rules` (`precoValido`)
- Modify: `__tests__/utils/precos.test.js` (só o bloco `describe('catálogo PESQUISAS_PRECO'…)`)
- Create: `__tests__/utils/referenciaPreco.test.js`

**Interfaces:**
- Consumes: `normalizarTexto` (`src/utils/texto.js`), `formatarMoeda` (`src/utils/moeda.js`), `PESQUISAS_PRECO`.
- Produces (todas exportadas de `src/utils/referenciaPreco.js`):
  - `palavrasDoTexto(texto) → string[]`
  - `encontrarProduto(texto, categoria = null) → { pesquisa, item } | null`
  - `situacaoTeto({ precoCentavos, unidade }, { tetoCentavos, unidadeItem }) → { tipo, percentual? }`, `tipo` ∈ `'sem-teto' | 'a-combinar' | 'unidade-diferente' | 'dentro' | 'acima'`; `percentual` só em `'acima'`.
  - `textoTeto(tetoCentavos, unidadeItem) → string` ("R$ 3.150,00 / cabeça")
  - `textoSituacao(situacao) → string | null`
  - Itens do catálogo ganham o campo opcional `palavras: string[]`.

- [ ] **Step 1: Atualizar o teste do catálogo** em `__tests__/utils/precos.test.js`:

```js
expect(PESQUISAS_PRECO.map((p) => p.valor)).toEqual(['animais', 'hortalicas', 'frutas', 'graos', 'laticinios', 'outros']);
expect(PESQUISAS_PRECO.map((p) => p.itens.length)).toEqual([3, 12, 10, 6, 7, 5]);
// e: frutas e outros com todos os itens em 'kg'; nenhum valor de item repetido no catálogo inteiro.
```

- [ ] **Step 2: Escrever `__tests__/utils/referenciaPreco.test.js`** com estes casos:

```js
palavrasDoTexto('Mangas Tommy, 20kg!')        // ['manga', 'tommy', '20kg']
palavrasDoTexto('Feijão-de-corda')            // ['feijao', 'de', 'corda']
palavrasDoTexto('mel')                        // ['mel']   (3 letras: não perde nada)
palavrasDoTexto('')                           // []

encontrarProduto('Garrote nelore 18 meses', 'animais') // { pesquisa: 'animais', item: 'gado-nelore' }
encontrarProduto('Vaca leiteira parida', 'animais')    // { pesquisa: 'animais', item: 'vaca-de-leite' }
encontrarProduto('Doce de leite caseiro', 'laticinios')// { pesquisa: 'laticinios', item: 'doce-de-leite' }
encontrarProduto('Leite de vaca', 'laticinios')        // { pesquisa: 'laticinios', item: 'leite' }
encontrarProduto('Cebola roxa', 'hortalicas')          // item 'cebola-roxa' (frase mais longa vence)
encontrarProduto('Cebolas', 'hortalicas')              // item 'cebola-branca'
encontrarProduto('Mangas tommy', 'frutas')             // { pesquisa: 'frutas', item: 'manga' }
encontrarProduto('Farinha de mandioca', 'outros')      // { pesquisa: 'outros', item: 'farinha-de-mandioca' }
encontrarProduto('Queijo de coalho', 'outros')         // { pesquisa: 'laticinios', item: 'queijo-coalho' } (nada em Outros → todas)
encontrarProduto('Milho e arroz', 'graos')             // item 'arroz' (empate de pontos → primeiro do catálogo)
encontrarProduto('nelore')                             // { pesquisa: 'animais', item: 'gado-nelore' }
encontrarProduto('manga', 'todas')                     // { pesquisa: 'frutas', item: 'manga' } (categoria que não é pesquisa = todas)
encontrarProduto('Cajuína', 'outros')                  // null (palavra inteira)
encontrarProduto('Mangaba')                            // null
encontrarProduto('Trator usado', 'outros')             // null
encontrarProduto('', 'animais')                        // null

const teto = { tetoCentavos: 315000, unidadeItem: 'cabeça' };
situacaoTeto({ precoCentavos: 320000, unidade: '' }, { tetoCentavos: null, unidadeItem: 'cabeça' }) // { tipo: 'sem-teto' }
situacaoTeto({ precoCentavos: 0, unidade: '' }, teto)          // { tipo: 'a-combinar' }
situacaoTeto({ precoCentavos: 320000, unidade: 'kg' }, teto)   // { tipo: 'unidade-diferente' }
situacaoTeto({ precoCentavos: 320000, unidade: '' }, teto)     // { tipo: 'acima', percentual: 1.6 }
situacaoTeto({ precoCentavos: 300000, unidade: 'Cabeças' }, teto) // { tipo: 'dentro' }
situacaoTeto({ precoCentavos: 315000, unidade: 'cabeça' }, teto)  // { tipo: 'dentro' } (igual ao teto)
situacaoTeto({ precoCentavos: 500, unidade: 'quilo' }, { tetoCentavos: 400, unidadeItem: 'kg' }) // { tipo: 'acima', percentual: 25 }

textoTeto(315000, 'cabeça')                          // 'R$ 3.150,00 / cabeça'
textoSituacao({ tipo: 'acima', percentual: 1.6 })    // 'Acima do teto · +1,6%'
textoSituacao({ tipo: 'acima', percentual: 25 })     // 'Acima do teto · +25,0%'
textoSituacao({ tipo: 'dentro' })                    // 'Dentro do teto'
textoSituacao({ tipo: 'a-combinar' })                // null  (idem 'sem-teto', 'unidade-diferente')
```

- [ ] **Step 3: Rodar os testes e ver falhar**

Run: `npx jest __tests__/utils/referenciaPreco.test.js __tests__/utils/precos.test.js`
Expected: FAIL (módulo `referenciaPreco` inexistente; catálogo com 4 pesquisas).

- [ ] **Step 4: Catálogo em `src/constantes.js`** — exatamente as tabelas da spec §4 (pesquisas Frutas e Outros, frutas saindo de Hortaliças, ordem Animais, Hortaliças, Frutas, Grãos, Leite, Outros) e as `palavras` da spec §5. Itens sem linha na tabela da §5 não ganham `palavras` (vale o rótulo). Ajuste o comentário de `itensPreco` se precisar aceitar `palavras` (ex.: `[valor, rotulo, palavras]`).

- [ ] **Step 5: Implementar `src/utils/referenciaPreco.js`**

- `palavrasDoTexto`: `normalizarTexto`, todo caractere fora de `[a-z0-9]` vira espaço, separa por espaço, descarta vazios, e palavra com mais de 3 caracteres terminada em "s" perde o "s".
- `encontrarProduto`: frases de cada item = `palavras` ou `[rotulo]`, cada uma passada por `palavrasDoTexto`. Uma frase casa quando suas palavras aparecem seguidas nas palavras do texto. Pontos = comprimento de `palavras.join(' ')` da frase. Melhor item de uma lista = maior pontuação; empate fica com o primeiro na ordem do catálogo. Busca primeiro na pesquisa cujo `valor === categoria`; se nada casar ali (ou a categoria não for pesquisa), busca em todas.
- `situacaoTeto`: a ordem da spec §3. Unidade: `palavrasDoTexto(unidade).join(' ')`, depois equivalências `quilo|kilo|quilograma|kg|kgs → kg`, `cabeca|cab → cabeca`, `l|lt|litro → litro`, `pe|pes → pe`, `un|und|unid|unidade → unidade` (lembre que o "s" final já saiu de palavras com mais de 3 letras, então "kgs" e "pes" precisam estar na lista). Unidade do anúncio vazia = igual. `percentual = Math.round(((preco - teto) / teto) * 1000) / 10`.
- `textoTeto`: `${formatarMoeda(tetoCentavos)} / ${unidadeItem}`.
- `textoSituacao`: `'Dentro do teto'`; `'Acima do teto · +' + percentual.toFixed(1).replace('.', ',') + '%'`; senão `null`.

- [ ] **Step 6: Regras** — em `firestore.rules`, `precoValido()` passa a aceitar `novo().pesquisa in ['animais','hortalicas','frutas','graos','laticinios','outros']`. Nada mais muda nas regras.

- [ ] **Step 7: Rodar e ver passar**

Run: `npm test` e `npx expo lint`
Expected: todos os testes passam; lint sem erros.

- [ ] **Step 8: Commit**

```bash
git add src/constantes.js src/utils/referenciaPreco.js firestore.rules __tests__/utils/precos.test.js __tests__/utils/referenciaPreco.test.js
git commit -m "Adiciona Frutas, Outros e palavras-chave da referência de preços"
```

---

### Task 2: Hook da referência e cartão no detalhe do anúncio

**Files:**
- Create: `src/hooks/useReferenciaPreco.js`
- Create: `src/screens/feira/CartaoReferencia.js`
- Modify: `src/screens/feira/DetalheAnuncio.js`

**Interfaces:**
- Consumes: `encontrarProduto`, `situacaoTeto`, `textoTeto`, `textoSituacao` (Task 1); `pesquisaDe`, `itemDe`, `resumoItem`, `mediasPorPeriodo`, `dadosGraficoPreco`, `textoVariacao` (`src/utils/precos.js`, só importar); `useColecao` (`src/hooks/useColecao.js`).
- Produces:
  - `useReferenciaPreco(texto, categoria) → { produto, resumo, dadosGrafico, carregando, erro }`, com `produto = { pesquisa, item, rotulo, unidade, rotuloPesquisa, periodo } | null`, `resumo` = resultado de `resumoItem` (ou `null` sem produto), `dadosGrafico` = `dadosGraficoPreco(mediasPorPeriodo(...))`.
  - `CartaoReferencia({ referencia, precoAnuncio, aoAbrir })` (default export): `null` quando `referencia.produto` é `null`.

- [ ] **Step 1: Hook** — `produto` via `useMemo(encontrarProduto(texto, categoria))` mais os dados de `pesquisaDe`/`itemDe`; `useColecao('precos', { publica: true, filtros: [['pesquisa', '==', produto?.pesquisa ?? null]], ativo: Boolean(produto) })` — mesma consulta do `DetalhePreco`, filtros só com `pesquisa` para o listener não reassinar a cada tecla; filtra `r.item === produto.item` no app.

- [ ] **Step 2: `CartaoReferencia`** — `CartaoVidro` com `Eyebrow` "Preço de referência · {rotuloPesquisa}", rótulo do produto (`tipografia.subtitulo` ou o estilo de título menor que o projeto usar), e:
  - carregando → texto de apoio "Carregando…"; erro → a mensagem de erro;
  - sem média → "Sem preço na pesquisa ainda";
  - com média → "Teto: R$ 3.150,00 / cabeça" (`textoTeto`), o `BadgeStatus` de `textoSituacao(situacaoTeto(precoAnuncio, …))` quando não for `null` (verde dentro, vermelho acima), "O anúncio usa outra unidade." quando `unidade-diferente`, a linha de `textoVariacao(resumo.variacao)` e o `GraficoBarras` com `unidade={'R$ / ' + produto.unidade}`.
  - `Botao` "Ver pesquisa" (`variante` secundária, se existir) chamando `aoAbrir`.

- [ ] **Step 3: `DetalheAnuncio`** — `const referencia = useReferenciaPreco(anuncio?.titulo ?? '', anuncio?.categoria ?? null)` chamado antes de qualquer `return` antecipado (regra dos hooks); `<CartaoReferencia>` logo abaixo do cartão principal, com `precoAnuncio={{ precoCentavos: anuncio.precoCentavos, unidade: anuncio.unidade }}` e `aoAbrir` navegando para `DetalhePreco` com `{ pesquisa, item }` do produto.

- [ ] **Step 4: Verificar**

Run: `npm test` e `npx expo lint`
Expected: tudo passa (sem testes novos: telas não têm teste neste projeto).

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useReferenciaPreco.js src/screens/feira/CartaoReferencia.js src/screens/feira/DetalheAnuncio.js
git commit -m "Mostra teto e gráfico da pesquisa no detalhe do anúncio"
```

---

### Task 3: Teto no formulário do anúncio e referência na busca da Feira

**Files:**
- Modify: `src/screens/feira/FormAnuncio.js`
- Modify: `src/screens/feira/Feira.js`

**Interfaces:**
- Consumes: `useReferenciaPreco` (Task 2); `situacaoTeto`, `textoTeto` (Task 1); `precoParaCentavos` (`src/utils/anuncios.js`); `textoVariacao` (`src/utils/precos.js`).
- Produces: nada para outras tarefas.

- [ ] **Step 1: `FormAnuncio`** — `useReferenciaPreco(valores.titulo, valores.categoria)`. Logo abaixo do campo de preço, uma linha de texto (só quando há produto):
  - sem média → "Sem preço na pesquisa para {rótulo} ainda." em `cores.textoTerciario`;
  - com média, situação `acima` → "Acima do teto da pesquisa ({rótulo}): {textoTeto}" em `cores.vermelho`;
  - com média, outra situação → "Teto da pesquisa ({rótulo}): {textoTeto}" em `cores.textoSecundario`, acrescentando " · O anúncio usa outra unidade." quando `unidade-diferente`.
  - Preço inválido (`precoParaCentavos` → `null`) conta como 0 (nunca vermelho). Salvar continua igual: a linha não bloqueia nada.

- [ ] **Step 2: `Feira`** — `useReferenciaPreco(modo === MODO_ANUNCIOS ? busca : '', categoria)`. Entre o seletor de categoria e a lista, quando há produto, um `CartaoItem`:
  - `titulo`: "Referência da pesquisa · {rótulo}";
  - `subtitulo`: carregando → "Carregando…"; erro → a mensagem; sem média → "Sem preço na pesquisa ainda"; senão `Teto ${textoTeto(...)} · ${textoVariacao(resumo.variacao)}`;
  - `aoPressionar` → `navigation.navigate('DetalhePreco', { pesquisa, item })`.

- [ ] **Step 3: Verificar**

Run: `npm test` e `npx expo lint`
Expected: tudo passa.

- [ ] **Step 4: Commit**

```bash
git add src/screens/feira/FormAnuncio.js src/screens/feira/Feira.js
git commit -m "Avisa o teto no anúncio e mostra a referência na busca da Feira"
```
