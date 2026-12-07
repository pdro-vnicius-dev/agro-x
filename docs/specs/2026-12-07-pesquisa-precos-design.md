# Pesquisa de Preços — Documento de Design

**Data:** 2026-12-07 · **Status:** aguardando aprovação do Pedro · **Entrega:** apresentação em 08/12/2026
**Complementa:** `docs/specs/2026-12-07-agro-x-design.md` (as regras de lá continuam valendo; aqui só o que é novo)

## 1. Intenção e porquê

O tema do AGRO X vem do levantamento da turma de Agropecuária (PDF "Temática do Aplicativo Projeto Integrador"). Esse levantamento é uma **pesquisa de preços**: 4 grupos, cada um com uma lista fixa de itens, anotando o preço toda semana ou todo mês. O app ainda não tinha lugar para isso.

Este módulo faz o app fazer o que a pesquisa da turma faz: cada integrante registra, do próprio celular, o preço que viu na feira ou no verdurão; todo mundo vê a mesma pesquisa; e cada item mostra o preço atual, quanto variou e o histórico. Na apresentação, o professor vê a pesquisa da própria turma dentro do app.

## 2. Objetivos, não-objetivos, anti-objetivos

**Objetivos**
- Registrar o preço de qualquer item das 4 pesquisas, com a data em que foi visto.
- **Pesquisa compartilhada** *(decisão do Pedro)*: todo usuário logado vê todos os registros; cada um edita e exclui só os seus.
- Para cada item: preço do período mais recente, variação em relação a um período anterior, e histórico (gráfico + lista).
- Salvar sem travar, offline, como o resto do app (spec principal §8.4).

**Não-objetivos**
- Grupos e integrantes dentro do app: qualquer usuário logado registra em qualquer pesquisa.
- Moderação, aprovação, exportar planilha ou relatório.
- Ligar a pesquisa aos anúncios (ex.: sugerir preço no formulário do anúncio).
- Mudar o Painel (Início).
- Itens fora da lista do PDF: o catálogo é fixo no código; incluir item = mudar o código.

**Anti-objetivos** (seria fracasso mesmo "funcionando")
- Média que mistura unidades (preço por "cabeça" com preço por "kg").
- Variação inventada: sem período anterior para comparar, a tela diz que não há comparação, nunca "0%".
- A Feira de anúncios mudar de comportamento (a parte "Anúncios" fica exatamente como está).
- Um usuário alterar ou excluir o registro de outro.

## 3. Restrições

- Tudo da spec principal: JavaScript puro, consultas sem `orderBy` junto de `where` (ordenação no app), salvar sem `await` travando a navegação, exclusão com confirmação, dinheiro em centavos inteiros, datas `"AAAA-MM-DD"`, testes unitários só para `utils/`.
- Prazo: pronto e testado ainda em 07/12. Reaproveitar o que existe: `useColecao`, `salvar`/`excluir`, `Seletor`, `CartaoItem`, `GraficoBarras`, `CampoData`, `paraCentavos`/`formatarMoeda`.
- As regras novas do Firestore precisam ser publicadas no console (o app não funciona sem elas).

## 4. Abordagens consideradas (onde o módulo fica)

| Abordagem | Trade-off | Decisão |
|---|---|---|
| Aba própria "Preços" no dock (6 abas) | A um toque, cara de módulo; dock apertado em celular pequeno ("Financeiro" pode cortar) | Descartada |
| **Dentro da aba Feira**, seletor `Anúncios \| Preços` no topo | Dock não muda; preço e feira são o mesmo assunto; a pesquisa fica um nível abaixo | **Escolhida pelo Pedro** |
| Card "Pesquisa de preços" no Início | Menor mudança; parece um extra e é fácil de não achar | Descartada |

## 5. Catálogo (do PDF)

Fica no código (`src/constantes.js`, junto das outras listas). Cada pesquisa tem `valor`, `rotulo` curto (chip), `titulo`, `local` e `periodo`; cada item tem `valor` (slug), `rotulo` e `unidade`. Ordem = ordem do PDF.

| Pesquisa (`valor`) | Chip | Título | Local | Período | Itens e unidade |
|---|---|---|---|---|---|
| `animais` | Animais | Animais da feira do gado | Feira do gado | semanal | Gabiru, Vaca de leite, Gado nelore — **cabeça** |
| `hortalicas` | Hortaliças | Hortaliças | Verdurões e feira pública | mensal | Cebola branca, Cebola roxa, Batata doce, Jerimum, Maracujá, **Alface (pé)**, Pimentão, Pimentinha, Limão comum, Goiaba, Laranja, Macaxeira, **Coentro (molho)**, **Banana (dúzia)**, Tomate, Tomate cereja, Abóbora — os sem marca em **kg** |
| `graos` | Grãos | Grãos para alimentação animal | (não informado no PDF) | semanal | Arroz, Feijão de corda, Feijão preto, Fava, Milho, Gergelim — **kg** |
| `laticinios` | Leite | Leite e derivados | (não informado no PDF) | mensal | **Leite (litro)**, Queijo coalho (kg), Queijo mussarela (kg), Requeijão, Margarina, Doce de leite, Creme de leite — os quatro últimos em **unidade** |

*Decisão do designer:* **a unidade é fixa por item** e não aparece como campo editável. É o que garante que a média e a variação comparem coisas iguais. As unidades acima são proposta; o Pedro confere com a turma.

## 6. Modelo de dados

Coleção nova no nível raiz: **`precos`**. Além de `uid`, `criadoEm`, `atualizadoEm` (postos pelo serviço):

| Campo | Tipo | Observação |
|---|---|---|
| `pesquisa` | `animais`\|`hortalicas`\|`graos`\|`laticinios` | |
| `item` | string | slug do catálogo (ex. `gado-nelore`) |
| `precoCentavos` | int > 0 | "1.500" → `150000` (mesma conversão do Financeiro) |
| `unidade` | string | copiada do catálogo ao criar; guarda o histórico se o catálogo mudar |
| `data` | `"AAAA-MM-DD"` | dia em que o preço foi visto; padrão hoje; não aceita data futura |
| `local` | string \| null | opcional, ex. "Verdurão do Centro" |
| `nomePesquisador` | string \| null | copiado do perfil ao criar (como `nomeVendedor` nos anúncios); não muda ao editar |

Ao editar, `pesquisa`, `item`, `unidade` e `nomePesquisador` não mudam (só preço, data e local).

## 7. Telas

### 7.1 Feira (aba existente)
Ganha no topo um `Seletor` **`Anúncios | Preços`** (padrão: Anúncios). Em "Anúncios" tudo continua como hoje (Todos/Meus, busca, categoria, botão "+" de anúncio). Em "Preços" aparece a pesquisa:

```
[ Anúncios | Preços ]
[ Animais | Hortaliças | Grãos | Leite ]
ANIMAIS DA FEIRA DO GADO
Semanal · Feira do gado
┌ Gado nelore                R$ 3.150,00 / cabeça ┐
│ Semana de 30/11 · 2 registros          ↓ 1,6%   │
├ Vaca de leite              R$ 4.800,00 / cabeça ┤
│ Semana de 30/11 · 1 registro      sem comparação│
├ Gabiru                          Sem preço ainda │
└─────────────────────────────────────────────────┘
                                             (+)
```

- Lista **todos** os itens do catálogo da pesquisa escolhida, na ordem do PDF, mesmo os sem registro ("Sem preço ainda").
- Preço mostrado = **média** dos registros do período mais recente que tem registro; legenda com o período e a quantidade de registros; à direita, a variação (↑ ou ↓ com o percentual, ou o texto de "sem comparação"/"estável" vindo da regra da §8). *Decisão do designer:* a seta usa cor neutra (`textoSecundario`), porque preço subindo é bom para quem vende e ruim para quem compra; o vermelho do app é só para alerta.
- Toque no item → DetalhePreco. Botão "+" → FormPreco com a pesquisa escolhida já marcada.
- O listener de `precos` só fica aberto enquanto "Preços" está visível (como Todos/Meus hoje).

### 7.2 DetalhePreco (nova, pilha da Feira; params `{ pesquisa, item }`)
- Cartão do item: nome, pesquisa, unidade, preço do período mais recente e variação.
- Gráfico (`GraficoBarras`) com a média dos **últimos 8 períodos com registro**, do mais antigo ao mais novo. Rótulo do período: semanal = `dd/mm` da segunda-feira da semana; mensal = mês abreviado (`dez/26`).
- Lista de registros, mais novos primeiro: `R$ 4,50 · 07/12/2026 · Verdurão do Centro · por Pedro`. Os registros do próprio usuário abrem o FormPreco para editar; os dos outros só aparecem.
- Botão "Registrar preço" → FormPreco com pesquisa e item já marcados.

### 7.3 FormPreco (nova, pilha da Feira; params `{ id }` para editar ou `{ pesquisa, item }` para criar)
- **Novo:** Pesquisa (`Seletor`) e Item (`Seletor` com os itens da pesquisa; quebra linha, todos visíveis). Ao trocar a pesquisa, o item volta a vazio.
- **Editar:** pesquisa e item aparecem só como texto.
- Preço em R$ (obrigatório, > 0), com a unidade do item no rótulo ("Preço por kg").
- Data (`CampoData`, padrão hoje, obrigatória, não pode ser futura).
- Local (opcional).
- Editar mostra "Excluir" com confirmação. Só o dono chega aqui para editar (a lista não abre registro alheio, e as regras recusam).

## 8. Contas (`src/utils/precos.js`, puras e testadas)

- `chavePeriodo(dataISO, periodo)`: semanal → data ISO da **segunda-feira** daquela semana; mensal → `"AAAA-MM"`. Conta feita sobre a string, sem fuso (usar os helpers de `utils/datas.js`).
- `rotuloPeriodo(chave, periodo)`: `"30/11"` ou `"dez/26"`.
- `mediasPorPeriodo(registros, periodo)` → `[{ chave, rotulo, mediaCentavos, quantidade }]`, do período mais antigo ao mais novo; média arredondada para centavo inteiro.
- **`variacaoPreco(medias)`** → `{ percentual, rotuloAnterior }` ou `null` quando não há com o que comparar. `percentual` é número com sinal (ex. `-1.6`); `rotuloAnterior` é o rótulo do período usado na comparação (ex. `"23/11"`). O formato de retorno é fixo, para as telas e os testes poderem contar com ele. A regra ia ser escrita pelo Pedro; ele a passou para mim ("escreva você o variacaoPreco"). *Decisão minha:*
  - Compara o período atual com o **imediatamente anterior no calendário** (a semana anterior, ou o mês anterior, com virada de ano). Se esse período não tem registro, devolve `null` ("sem comparação"). Motivo: a lista e o cartão da Feira não mostram `rotuloAnterior`, então "↑ 25%" tem de querer dizer sempre "em relação à semana (ou ao mês) passada", e nunca a um período de meses atrás.
  - O período sai do formato da chave (`"AAAA-MM"` = mensal, `"AAAA-MM-DD"` = semanal), sem mudar a assinatura.
  - `percentual = (atual − anterior) / anterior × 100`, arredondado a 1 casa **antes** do limite de "estável" de `textoVariacao`, para o limite valer sobre o número que a tela mostra (0,96% vira "↑ 1,0%", não "estável"). Zero negativo vira 0.
- `textoVariacao(variacao)` → `"↑ 5,2%"`, `"↓ 1,6%"`, `"estável"` ou `"sem comparação"` (`null`). *Decisão do designer:* "estável" quando `|percentual| < 1`.
- `resumoItem(registros, periodo)` → `{ mediaCentavos | null, rotuloPeriodo, quantidade, variacao }` para a lista e o detalhe (`variacao` no formato de `variacaoPreco`). O DetalhePreco mostra também "comparado com {rotuloAnterior}".
- *Decisão do designer:* a unidade do **catálogo** é a oficial; as médias usam todos os registros do item, sem filtrar por `unidade`. O `unidade` gravado no registro só aparece na lista de registros (histórico).
- `validarPreco`, `montarPreco(valores, { perfil, editando })`, `valoresIniciaisPreco` — mesmo formato de `utils/anuncios.js`.

## 9. Consultas e regras

**Consulta:** `useColecao('precos', { publica: true, filtros: [['pesquisa', '==', p]] })`. Só igualdade, sem `orderBy` (índice simples, automático) e sem `limit` (o volume da turma é pequeno; `limit` sem ordem traria um recorte arbitrário). Agrupar e ordenar no app. O detalhe filtra o item no app a partir da mesma consulta.

**Regras** (acrescentar em `firestore.rules`, mesmo estilo de `anuncios`):
```
match /precos/{id} {
  allow read: if logado();
  allow create: if criaComoDono() && precoValido();
  allow update: if mantemDono() && precoValido();
  allow delete: if logado() && (resource == null || dono());
}
```
`precoValido()` = `novo().precoCentavos is int && novo().precoCentavos > 0 && novo().pesquisa in ['animais','hortalicas','graos','laticinios'] && novo().item is string && novo().data is string`.

**Publicação:** à mão, no console do Firebase (projeto `agro-x-142ac`, Firestore → Regras), pelo navegador embutido, como foi feito com as regras atuais, e só com o OK do Pedro. Sem Firebase CLI. Depois de publicar, conferir que o texto no console é igual ao `firestore.rules`.

## 10. Data no navegador (prévia)

*Decisão do designer:* hoje o `CampoData` só abre o calendário do Android, então na prévia web não dá para escolher data. No navegador (`Platform.OS === 'web'`) ele passa a mostrar um campo de texto `DD/MM/AAAA` que devolve `"AAAA-MM-DD"` (ou erro de formato). **No Android nada muda.** Motivo: carregar preços de semanas anteriores na prévia, para o gráfico e a variação aparecerem; de quebra, os outros formulários também aceitam data no navegador.

## 11. Dados de exemplo

Depois de pronto, registrar pela própria interface do app, na prévia web (onde o Pedro já está logado), alguns preços de exemplo dos itens do PDF, em 2–3 períodos, para a demonstração mostrar histórico e variação. Sem script de seed e sem credencial de serviço. São valores de exemplo, não a pesquisa real: o ideal é os grupos lançarem os números verdadeiros antes da apresentação.

## 12. Git

Branch `feature/pesquisa-precos`, criada a partir de `feature/acabamento` (o PR #1 ainda não foi integrado na `main`). Commits pequenos, no imperativo, em português. Push e PR só com o OK do Pedro.

## 13. Deixado para o construtor

- Como dividir o código da tela da Feira (ex.: um componente para a lista de anúncios e outro para a pesquisa).
- Textos de tela, estados vazios e de erro, detalhes de layout.
- Formatação dos valores no gráfico (hoje `GraficoBarras` mostra 1 casa decimal).
- Nomes das rotas novas, desde que sigam o padrão do `AppTabs` (`DetalhePreco`, `FormPreco`).

## 14. Em aberto

- **Unidades por item** (§5): proposta do designer; o Pedro confere com a turma.
- **Regra da variação** (§8): o Pedro escreve.
