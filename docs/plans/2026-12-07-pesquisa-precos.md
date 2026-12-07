# Pesquisa de Preços — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Adicionar à aba Feira uma pesquisa de preços compartilhada, com os itens do PDF da turma, preço por período, variação e histórico.

**Architecture:** Coleção nova `precos` (leitura para todo logado, escrita só do dono), catálogo fixo em `src/constantes.js` e contas puras em `src/utils/precos.js`. A tela da Feira ganha o seletor `Anúncios | Preços`; a parte Preços é um componente novo, e DetalhePreco e FormPreco entram na pilha da Feira.

**Tech Stack:** Expo SDK 58, React Native 0.88, React Navigation 7, Firebase JS SDK 13 (Firestore), Jest (`jest-expo`).

**Spec:** `docs/specs/2026-12-07-pesquisa-precos-design.md` (complementa `docs/specs/2026-12-07-agro-x-design.md`).

## Global Constraints

- JavaScript puro, sem TypeScript; nenhuma dependência nova.
- Datas como `"AAAA-MM-DD"`; dinheiro em centavos inteiros, convertido com `paraCentavos` (`src/utils/moeda.js`), que já entende "1.500".
- Consulta de `precos`: `useColecao('precos', { publica: true, filtros: [['pesquisa', '==', p]] })`, sem `orderBy` e sem `limit`; ordenar e agrupar no app.
- Salvar com `salvar(...)` **sem await** travando a navegação: `promessa.catch(Alert)` e `navigation.goBack()` na hora. Excluir sempre com `Alert.alert` de confirmação.
- A parte "Anúncios" da Feira se comporta exatamente como hoje.
- `CampoData` no Android não muda; o campo de texto é só para `Platform.OS === 'web'`.
- Textos em português; cores e medidas de `src/theme.js`; vermelho só para alerta (a seta de variação usa `cores.textoSecundario`).
- Commits pequenos no imperativo em português, terminando com `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Ao fim de cada tarefa: `npm test` e `npx eslint .` sem falhas.

## Review Focus

1. Preço digitado com ponto de milhar ("1.500" por uma vaca) tem de virar R$ 1.500,00, não R$ 1,50. → teste em `montarPreco` (Tarefa 1).
2. Datas na virada da semana e do ano: domingo pertence à semana da segunda anterior; 01/01/2026 (quinta) cai na semana de 29/12/2025. → testes de `chavePeriodo` (Tarefa 1).
3. Item sem registro, ou com um período só: a tela mostra "Sem preço ainda" / "sem comparação", nunca "0%" nem quebra. → testes de `resumoItem` e `textoVariacao` (Tarefa 1).
4. Registro de outra pessoa: aparece na lista, mas não abre para editar; FormPreco aberto com o id de outro mostra aviso, e as regras recusam a escrita. → Tarefas 1 (regras) e 4.
5. Data digitada inválida no navegador ("31/02/2026", "12/2026"): mensagem de erro, nunca uma data errada salva. → testes de `lerDataDigitada` (Tarefa 2).

---

### Tarefa 1: Catálogo, contas da pesquisa e regras

**Files:**
- Modify: `src/constantes.js` (acrescentar `PESQUISAS_PRECO`)
- Create: `src/utils/precos.js`
- Create: `__tests__/utils/precos.test.js`
- Modify: `firestore.rules` (bloco `precos`)

**Interfaces:**
- Produces:
  - `PESQUISAS_PRECO`: `[{ valor, rotulo, titulo, local, periodo, itens: [{ valor, rotulo, unidade }] }]`, valores da spec §5. Slugs exatos — animais: `gabiru`, `vaca-de-leite`, `gado-nelore`; hortalicas: `cebola-branca`, `cebola-roxa`, `batata-doce`, `jerimum`, `maracuja`, `alface`, `pimentao`, `pimentinha`, `limao-comum`, `goiaba`, `laranja`, `macaxeira`, `coentro`, `banana`, `tomate`, `tomate-cereja`, `abobora`; graos: `arroz`, `feijao-de-corda`, `feijao-preto`, `fava`, `milho`, `gergelim`; laticinios: `leite`, `queijo-coalho`, `queijo-mussarela`, `requeijao`, `margarina`, `doce-de-leite`, `creme-de-leite`. `local` é `null` em graos e laticinios.
  - Em `src/utils/precos.js`:
    - `pesquisaDe(valor)` e `itemDe(pesquisa, item)`, que devolvem o objeto do catálogo ou `undefined`.
    - `chavePeriodo(dataISO, periodo)`: semanal → ISO da segunda-feira da semana; mensal → `"AAAA-MM"`.
    - `rotuloPeriodo(chave, periodo)`: `"30/11"` ou `"dez/26"`.
    - `mediasPorPeriodo(registros, periodo)` → `[{ chave, rotulo, mediaCentavos, quantidade }]`, em ordem crescente de chave. `mediaCentavos` é a média arredondada com `Math.round`.
    - `variacaoPreco(medias)` → `{ percentual, rotuloAnterior } | null`. Nesta tarefa é um provisório que devolve `null` com o comentário `// Regra escrita pelo Pedro (spec §8)`.
    - `textoVariacao(variacao)` → `'sem comparação'` | `'estável'` (quando `|p| < 1`) | `'↑ 5,2%'` | `'↓ 1,6%'`, com uma casa decimal e vírgula.
    - `resumoItem(registros, periodo)` → `{ mediaCentavos, rotuloPeriodo, quantidade, variacao }`. Sem registros: `{ mediaCentavos: null, rotuloPeriodo: null, quantidade: 0, variacao: null }`.
    - `dadosGraficoPreco(medias)` → os últimos 8 períodos como `[{ rotulo, valor }]`, com `valor` em reais.
    - `validarPreco(valores, hoje)` → `{ campo: mensagem }`. Os campos são `pesquisa`, `item`, `preco` e `data`; a data não pode passar de `hoje`.
    - `montarPreco(valores, { perfil = null, editando = false })`:
      - ao criar: `{ pesquisa, item, unidade (do catálogo), precoCentavos, data, local, nomePesquisador: perfil?.nome?.trim() || null }`;
      - ao editar: só `{ precoCentavos, data, local }`;
      - lança erro se o preço for inválido.
    - `valoresIniciaisPreco(registro, { pesquisa, item, hoje })` → `{ pesquisa, item, preco, data, local }`.

- [ ] **Passo 1: Escrever os testes que falham** em `__tests__/utils/precos.test.js`:
  - `chavePeriodo`:
    - `('2026-12-07','semanal')` → `'2026-12-07'` (segunda);
    - `('2026-12-06','semanal')` → `'2026-11-30'` (domingo);
    - `('2026-12-13','semanal')` → `'2026-12-07'`;
    - `('2026-01-01','semanal')` → `'2025-12-29'`;
    - `('2026-12-07','mensal')` → `'2026-12'`.
  - `rotuloPeriodo`: `('2026-11-30','semanal')` → `'30/11'`; `('2026-12','mensal')` → `'dez/26'`.
  - `mediasPorPeriodo`:
    - registros `[{data:'2026-11-24',precoCentavos:310000},{data:'2026-12-01',precoCentavos:300000},{data:'2026-12-03',precoCentavos:320000}]`, semanal → chaves `['2026-11-23','2026-11-30']`, médias `[310000, 310000]`, quantidades `[1, 2]`;
    - `[101, 100]` no mesmo período → média `101`.
  - `textoVariacao`:
    - `null` → `'sem comparação'`;
    - `{percentual:0.4}` e `{percentual:-0.99}` → `'estável'`;
    - `{percentual:5.2}` → `'↑ 5,2%'`;
    - `{percentual:-1.6}` → `'↓ 1,6%'`;
    - `{percentual:1}` → `'↑ 1,0%'`.
  - `variacaoPreco`: `[]` e uma média só → `null`.
  - `resumoItem`:
    - `[]` → o objeto vazio acima;
    - com os 3 registros do caso de `mediasPorPeriodo` → `mediaCentavos 310000`, `rotuloPeriodo '30/11'`, `quantidade 2`.
  - `dadosGraficoPreco`: 10 médias → 8 itens, o primeiro é a 3ª média, e `valor` = `mediaCentavos / 100`.
  - `validarPreco`:
    - preço `''` ou `'0'` → `erros.preco`;
    - data `'2026-12-08'` com hoje `'2026-12-07'` → `erros.data`;
    - sem item → `erros.item`;
    - tudo certo → `{}`.
  - `montarPreco`:
    - `preco:'1.500'` → `precoCentavos 150000`;
    - cria com `unidade 'cabeça'` para `gado-nelore`, `nomePesquisador` do perfil e `local '  '` → `null`;
    - `editando: true` → só as chaves `precoCentavos`, `data` e `local`.
  - Catálogo: 4 pesquisas, com 3, 17, 6 e 7 itens; todo item tem `unidade`.
- [ ] **Passo 2:** `npx jest __tests__/utils/precos.test.js` → FAIL (módulo não existe).
- [ ] **Passo 3: Implementar `PESQUISAS_PRECO` e `src/utils/precos.js`.** Para a segunda-feira, usar `deISO(iso).getDay()` com o deslocamento `(dia + 6) % 7` e depois `somarDias(iso, -deslocamento)`; `mesISO` dá a chave mensal.
- [ ] **Passo 4:** `npx jest __tests__/utils/precos.test.js` → PASS; `npm test` e `npx eslint .` limpos.
- [ ] **Passo 5: Regras.** Em `firestore.rules`, acrescentar a função `precoValido()` e o bloco `match /precos/{id}` exatamente como na spec §9, no estilo do bloco `anuncios`.
- [ ] **Passo 6: Commit.** `git add src/constantes.js src/utils/precos.js __tests__/utils/precos.test.js firestore.rules`; mensagem "Adiciona catálogo, contas e regras da pesquisa de preços".

### Tarefa 2: Data digitada no navegador

**Files:**
- Modify: `src/utils/datas.js` (acrescentar `lerDataDigitada`)
- Modify: `__tests__/utils/datas.test.js`
- Modify: `src/components/CampoData.js`

**Interfaces:**
- Produces: `lerDataDigitada(texto)` → `'AAAA-MM-DD'`, ou `null` se o texto não for uma data real no formato `D/M/AAAA` ou `DD/MM/AAAA`. O `CampoData` mantém as mesmas props.

- [ ] **Passo 1: Testes que falham.**
  - `'07/12/2026'` → `'2026-12-07'`;
  - `'7/1/2026'` → `'2026-01-07'`;
  - `'31/02/2026'`, `'12/2026'`, `''` e `'ab/cd/efgh'` → `null`;
  - `'29/02/2028'` → `'2028-02-29'`.
- [ ] **Passo 2:** `npx jest __tests__/utils/datas.test.js` → FAIL.
- [ ] **Passo 3: Implementar `lerDataDigitada`** (confere a data real montando-a com `paraISO`/`deISO` e comparando com o texto lido).
- [ ] **Passo 4: `CampoData`.** Em `Platform.OS === 'web'`, renderizar um `Campo` com placeholder `DD/MM/AAAA`, iniciado com `formatarData(valor)`.
  - Ao sair do campo: data válida → `aoMudar(iso)`.
  - Vazio em campo opcional → `aoMudar(null)`.
  - Texto inválido → mensagem "Use o formato DD/MM/AAAA" no lugar do erro.
  - Fora do web, o código atual fica intacto.
- [ ] **Passo 5:** `npm test` e `npx eslint .` limpos.
- [ ] **Passo 6: Commit.** Mensagem "Permite digitar a data no navegador".

### Tarefa 3: Preços dentro da Feira e DetalhePreco

**Files:**
- Modify: `src/screens/feira/Feira.js`
- Create: `src/screens/feira/PesquisaPrecos.js` (componente, não rota)
- Create: `src/screens/feira/DetalhePreco.js`
- Modify: `src/navigation/AppTabs.js` (rota `DetalhePreco`)

**Interfaces:**
- Consumes (da Tarefa 1): `PESQUISAS_PRECO`, `pesquisaDe`, `itemDe`, `resumoItem`, `textoVariacao`, `mediasPorPeriodo`, `dadosGraficoPreco` e `rotuloPeriodo`; também `formatarMoeda` e `ordenarPorData` (`utils/painel.js`).
- Produces:
  - rota `DetalhePreco` com params `{ pesquisa, item }`, cujo título no cabeçalho é o rótulo do item;
  - navegação para `FormPreco` com `{ pesquisa }`, `{ pesquisa, item }` ou `{ id }` (a rota nasce na Tarefa 4).

- [ ] **Passo 1: Feira.** Pôr no topo um `Seletor` com `[{valor:'anuncios',rotulo:'Anúncios'},{valor:'precos',rotulo:'Preços'}]`, padrão `'anuncios'`.
  - Em `'anuncios'`, o conteúdo atual fica como está.
  - Os `useColecao` de anúncios recebem `ativo` falso quando o modo é `'precos'`.
  - O botão "+" cria anúncio em `'anuncios'` e abre `FormPreco { pesquisa }` em `'precos'`.
- [ ] **Passo 2: PesquisaPrecos** (spec §7.1).
  - Topo e filtro:
    - `Seletor` das 4 pesquisas, padrão `'animais'`;
    - título com `Eyebrow` e a legenda `"Semanal · Feira do gado"` (omite o local quando é `null`).
  - Lista:
    - todos os itens do catálogo, com `CartaoItem`;
    - subtítulo do item: `"Semana de 30/11 · 2 registros"` (mensal: `"dez/26 · 1 registro"`);
    - o lado direito mostra o preço com a unidade e `textoVariacao` em `cores.textoSecundario`;
    - item sem registro mostra "Sem preço ainda".
  - Toque no item → `DetalhePreco`.
  - Listener: `useColecao('precos', { publica: true, filtros: [['pesquisa','==',pesquisa]], ativo })`.
  - Carregando e erro: os mesmos componentes da Feira.
- [ ] **Passo 3: DetalhePreco** (spec §7.2). Usar a mesma consulta e filtrar o item no app.
  - Cartão com:
    - nome, pesquisa e unidade;
    - preço do período mais recente;
    - `textoVariacao` e "comparado com {rotuloAnterior}" quando houver.
  - `GraficoBarras` com `dadosGraficoPreco` e `unidade` = `"R$ / {unidade}"`.
  - Lista de registros, mais novos primeiro: `R$ 4,50 · 07/12/2026 · Local · por Nome`.
    - O registro com `uid === user.uid` abre `FormPreco { id }`.
    - Os dos outros não são tocáveis.
    - `pendente` mostra "⏳ sincronizando".
  - Botão "Registrar preço" → `FormPreco { pesquisa, item }`.
  - Params inválidos (item fora do catálogo): `Vazio` com aviso.
- [ ] **Passo 4:** `npm test` e `npx eslint .` limpos. Abrir na prévia web e conferir:
  - troca Anúncios ↔ Preços;
  - troca das 4 pesquisas;
  - item vazio;
  - abrir um detalhe.
- [ ] **Passo 5: Commit.** Mensagem "Adiciona a pesquisa de preços na Feira".

### Tarefa 4: FormPreco (registrar, editar, excluir)

**Files:**
- Create: `src/screens/feira/FormPreco.js`
- Modify: `src/navigation/AppTabs.js` (rota `FormPreco`)

**Interfaces:**
- Consumes (da Tarefa 1): `validarPreco`, `montarPreco`, `valoresIniciaisPreco`, `PESQUISAS_PRECO`, `itemDe`. Também usa `salvar`, `excluir` e `buscarDoc` (`services/firestore.js`), `useAuth` (`user`, `perfil`), `useFormulario`, `temErros` e `hojeISO`.
- Produces: rota `FormPreco`, com título "Registrar preço" (sem id) ou "Editar preço" (com id).

- [ ] **Passo 1: Carregamento.** Com `id`, ler uma vez com `buscarDoc('precos', id)`, no padrão do FormAnuncio.
  - Registro inexistente → `Vazio` "Este registro não existe mais."
  - `uid` diferente do usuário → `Vazio` "Só quem registrou pode editar este preço."
- [ ] **Passo 2: Formulário** (spec §7.3).
  - Ao criar:
    - `Seletor` de pesquisa e de item; trocar a pesquisa limpa o item;
    - vindo do detalhe, os dois já chegam marcados.
  - Ao editar: pesquisa e item só como texto.
  - Campo de preço com o rótulo "Preço por {unidade} (R$)".
  - `CampoData` "Data em que viu o preço" e `Campo` "Local (opcional)".
  - Salvar:
    - `validarPreco(valores, hojeISO())`;
    - trava contra toque duplo (`useRef`, como no FormAnuncio);
    - `salvar('precos', montarPreco(valores, { perfil, editando }), user.uid, id)` sem await;
    - `promessa.catch(Alert)` e `goBack()`.
- [ ] **Passo 3: Excluir** (só ao editar).
  - `Alert.alert('Excluir preço?', …)` com Cancelar e Excluir.
  - Excluir chama `excluir('precos', id)` sem await, com `.catch(Alert)`, e depois `navigation.goBack()`.
- [ ] **Passo 4:** `npm test` e `npx eslint .` limpos. Na prévia web:
  - registrar um preço "1.500";
  - editar;
  - excluir;
  - ver a lista e o detalhe atualizarem.
- [ ] **Passo 5: Commit.** Mensagem "Adiciona o formulário de preço da pesquisa".

### Tarefa 5: Fechamento (feito pelo controlador com o Pedro)

Não é tarefa de subagente. Tudo que muda o projeto Firebase espera o OK do Pedro.

- [ ] **Passo 1: Regra da variação.** O Pedro escreve `variacaoPreco` no lugar do `TODO(human)` em `src/utils/precos.js`. Depois, acrescentar os testes da regra que ele escolheu, incluindo o caso com um período sem registro no meio. Commit.
- [ ] **Passo 2: Publicar as regras.** Com o OK do Pedro, publicar `firestore.rules` no console (Firestore → Regras) pelo navegador embutido e conferir o texto publicado.
- [ ] **Passo 3: Dados de exemplo.** Pela prévia, registrar 2–3 períodos para alguns itens de cada pesquisa (com datas passadas digitadas), para o gráfico e a variação aparecerem.
- [ ] **Passo 4: Revisão final.** Revisão do branch inteiro por um revisor novo, no modelo mais capaz. Depois, rodar `npm test` e `npx expo export --platform android` para confirmar que o pacote é gerado.
