# AGRO X — Documento de Design

**Data:** 2026-12-07 · **Status:** aprovado pelo time · **Entrega:** apresentação em 08/12/2026

## 1. Intenção e porquê

Trabalho final da disciplina de Desenvolvimento de Aplicativos Móveis (IFSertãoPE, Campus Ouricuri, Prof. Antonio Marcio). O tema vem do levantamento da turma de agropecuária: o produtor rural do Sertão.

O AGRO X junta em um só app tudo o que o pequeno produtor precisa no dia a dia: o **rebanho** (caprinos e ovinos, principalmente), a **roça**, o **dinheiro** que entra e sai, e uma **feira** para vender o que produz. O ponto não é ter três apps colados: é os módulos conversarem (vender um animal gera a entrada no financeiro; o painel mostra tudo junto).

A equipe escolheu conscientemente a versão ambiciosa, com o prazo curto. Por isso a construção é **em camadas**: ao fim de cada camada existe um app entregável.

## 2. Objetivos, não-objetivos, anti-objetivos

**Objetivos**
- Cumprir 100% dos 10 requisitos obrigatórios do PDF (ver §11).
- Funcionar no **APK em celular Android real**, não só no Expo Go.
- Ser usável com sinal fraco (Sertão): salvar não pode travar a tela.
- Aparência e comportamento profissionais: mensagens em português, estados de carregamento/vazio/erro, confirmação antes de excluir.

**Não-objetivos**
- iOS e web (só Android é avaliado).
- Notificações push.
- Pagamento dentro do app (a Feira só conecta pelo WhatsApp).
- Multi-propriedade ou multi-usuário por fazenda (1 conta = 1 produtor).
- Firebase Storage (exige plano Blaze desde 03/02/2026).

**Anti-objetivos** (seria fracasso mesmo "funcionando")
- APK que abre em branco por falta de variáveis de ambiente.
- Três módulos pela metade em vez de camadas completas.
- Usuário vendo ou alterando dados de outro usuário (fora os anúncios públicos da Feira, que são só leitura para terceiros).
- Painel com alertas falsos (vacina "atrasada" que já foi aplicada, animal excluído).
- Histórico do Git sem commits de todos os integrantes.

## 3. Restrições (do professor — inegociáveis)

1. `npx create-expo-app@latest agro-x --template blank` — **JavaScript puro, sem TypeScript**.
2. Firebase Authentication e-mail/senha: cadastro, login, logout, sessão mantida (AsyncStorage). Telas internas só para autenticado.
3. Cloud Firestore com ≥ 2 coleções do tema.
4. CRUD completo (criar, listar, editar, excluir) em ≥ 1 coleção, lista atualizada na tela.
5. Registros guardam o `uid` do criador; cada usuário vê/altera só o que é seu.
6. Regras de segurança do Firestore (modo teste é aceito, mas faremos regras reais — valem nota).
7. ≥ 4 telas com React Navigation (login, cadastro, lista, formulário).
8. Config do Firebase em `.env` (fora do Git) + `.env.example` no repositório. Variáveis com prefixo `EXPO_PUBLIC_`.
9. Projeto Firebase próprio da equipe, com Auth e Firestore ativados.
10. README com nome, tema, integrantes, funcionalidades, prints, como executar.
- Entrega: link do GitHub; Release `v1.0.0` com `.apk` anexado; commits de todos; uma branch por tarefa (`feature/...`), merge/PR na `main`.

## 4. Abordagens consideradas

| Abordagem | Trade-off | Decisão |
|---|---|---|
| Só um módulo (Rebanho) bem feito | Menor risco, menos "originalidade" | Descartada pelo time |
| Três módulos completos construídos em paralelo | Máximo de funcionalidade, alto risco de nada ficar pronto | Descartada |
| **AGRO X em camadas** (Auth → Rebanho → APK → Financeiro+Painel → Roça → Feira → acabamento), com CRUD e listagem genéricos | Ambicioso, mas sempre entregável; o genérico faz 8 coleções custarem pouco mais que 1 | **Escolhida** |

## 5. Stack (decisões tomadas)

- **Expo SDK mais recente** (SDK 58 em dez/2026), JavaScript, template blank. Todos atualizam o Expo Go da Play Store.
- **Firebase JS SDK `firebase@12` ou superior** (`npx expo install firebase`). Versões anteriores dão erro de resolução de módulos nos SDKs atuais da Expo. Sem `metro.config.js` especial, a menos que o teste no APK mostre necessidade.
- **Auth:** `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })`, chamado **uma vez**, com proteção contra dupla inicialização no hot reload (try/catch caindo em `getAuth(app)`).
- **Navegação:** React Navigation (native-stack + bottom-tabs), `react-native-screens`, `react-native-safe-area-context`.
- **Libs Expo** (sempre via `npx expo install`): `@react-native-async-storage/async-storage`, `@react-native-community/datetimepicker`, `expo-image-picker`, `expo-image-manipulator`, `@expo/vector-icons`.
- **Gráfico:** feito à mão com `View`s (barras). Nenhuma lib de gráfico.
- **Visual:** `expo-linear-gradient` (fundo e superfícies de vidro), `expo-font` + `@expo-google-fonts/inter` (fonte Inter). Ver §16.
- **Build:** EAS Build, perfil `preview` gerando APK. Plano B: `npx expo prebuild` + Android Studio local no Windows.
- **Qualidade:** `npx expo lint` + Prettier. Testes unitários com `jest-expo` só para `utils/` (datas, moeda, alerta de vacina).

## 6. Navegação e telas

```
RootNavigator
├── Splash (enquanto onAuthStateChanged não responde — evita piscar o login)
├── AuthStack (deslogado)
│   ├── Login
│   ├── Cadastro            (nome, propriedade, município, WhatsApp, e-mail, senha)
│   └── EsqueciSenha        (sendPasswordResetEmail)
└── AppTabs (logado) — ícone de Perfil no cabeçalho
    ├── 🏠 Início   → Painel
    ├── 🐐 Rebanho  → ListaAnimais → DetalheAnimal → FormAnimal | FormManejo | FormPesagem
    ├── 🌱 Roça     → ListaPlantios → DetalhePlantio → FormPlantio | FormAtividade
    ├── 💰 Financeiro → ResumoFinanceiro (mês, entradas, saídas, saldo + lista) → FormLancamento
    └── 🛒 Feira    → Feira [Todos | Meus] + busca/categoria → DetalheAnuncio → FormAnuncio
    + Perfil (editar dados, sair)
```

O mesmo formulário (`FormX`) serve para criar e editar: recebe `id` opcional pela rota.

### Comportamento das telas-chave

- **Painel (Início):** cards com total de animais ativos (por espécie), vacinas/vermífugos atrasados e dos próximos 7 dias, partos previstos nos próximos 30 dias, colheitas previstas nos próximos 30 dias, saldo do mês. Cada card leva à tela correspondente.
- **ListaAnimais:** busca por brinco/nome, filtro por espécie e status (padrão: ativos). Badge de alerta se o animal tem dose atrasada.
- **DetalheAnimal:** dados + miniatura da foto; seções Manejos (histórico) e Pesagens (gráfico de barras do peso no tempo + ganho médio diário). Botão "Marcar como vendido" → muda status e oferece criar lançamento de entrada no Financeiro já preenchido.
- **ResumoFinanceiro:** seletor de mês; totais; lista do mês; filtro por origem (rebanho/roça/geral).
- **Feira:** "Todos" mostra anúncios ativos de todos os usuários (limite de 50, mais recentes primeiro); "Meus" mostra os do usuário com editar/excluir. DetalheAnuncio tem botão "Chamar no WhatsApp".

## 7. Modelo de dados (Firestore)

Todas as coleções ficam no **nível raiz**. Todo documento tem `uid` (string, imutável), `criadoEm` e `atualizadoEm` (`serverTimestamp()`).

**Convenções**
- Datas sem hora: string `"AAAA-MM-DD"` (ordena e compara como texto; sem bug de fuso UTC-3).
- Dinheiro: inteiro em **centavos** (`valorCentavos`). Entrada "12,50" → `1250`.
- Peso/área: número; a entrada aceita vírgula ("12,5" → `12.5`).
- Enums em minúsculas sem acento.

| Coleção | Campos (além de uid/criadoEm/atualizadoEm) |
|---|---|
| `usuarios/{uid}` | `nome`, `propriedade`, `municipio`, `whatsapp` (só dígitos, com 55+DDD) |
| `animais` | `brinco` (string, obrigatório), `nome?`, `especie` (`caprino`\|`ovino`\|`bovino`\|`outro`), `raca?`, `sexo` (`macho`\|`femea`), `nascimento?` (data), `status` (`ativo`\|`vendido`\|`morto`), `previsaoParto?` (data, só fêmeas), `temFoto` (bool), `obs?` |
| `fotosAnimais/{animalId}` | `uid`, `base64` (JPEG ~300px, ~30 KB) — carregada só no DetalheAnimal |
| `manejos` | `animalId`, `tipo` (`vacina`\|`vermifugo`\|`medicamento`), `produto`, `data`, `proximaData?` |
| `pesagens` | `animalId`, `data`, `pesoKg` |
| `plantios` | `cultura`, `areaHa?`, `local?`, `dataPlantio`, `previsaoColheita?`, `status` (`planejado`\|`plantado`\|`colhido`) |
| `atividades` | `plantioId`, `tipo` (`preparo`\|`plantio`\|`adubacao`\|`irrigacao`\|`defensivo`\|`colheita`\|`outro`), `data`, `obs?` |
| `lancamentos` | `tipo` (`entrada`\|`saida`), `categoria`, `valorCentavos` (int > 0), `data`, `descricao?`, `origem` (`rebanho`\|`roca`\|`geral`), `refId?` (animal/plantio) |
| `anuncios` | `titulo`, `categoria` (`animais`\|`graos`\|`hortalicas`\|`frutas`\|`laticinios`\|`outros`), `precoCentavos`, `unidade` (ex. "kg", "cabeça", "saco"), `municipio`, `descricao?`, `whatsapp`, `nomeVendedor`, `ativo` (bool) |

`nomeVendedor`, `whatsapp` e `municipio` são copiados do perfil ao criar o anúncio (desnormalização aceita; se o perfil mudar, anúncios antigos não mudam).

**Coleção com CRUD completo exigido:** `animais` (também todas as outras, via serviço genérico).

## 8. Regras de comportamento (onde moram os bugs)

1. **Consultas sempre com `where('uid','==',uid)`** (exceto Feira "Todos"). Regras do Firestore não filtram: consulta sem o filtro é recusada inteira.
2. **Sem `orderBy` junto com `where`** (evita índice composto). Ordenação feita no app.
3. **Listeners presos ao usuário:** `useColecao` depende do `user`; ao deslogar, todos os `onSnapshot` são cancelados antes do `signOut` concluir a troca de tela (evita erros de permissão).
4. **Salvar sem travar (offline):** id gerado com `doc(collection(db, nome))`; `setDoc`/`updateDoc` **sem `await`** bloqueando a navegação; volta para a lista na hora. Itens com `metadata.hasPendingWrites` mostram "⏳ sincronizando". Erros da promessa são capturados e mostrados em toast/alerta.
   - Limitação conhecida: o Firestore JS no React Native mantém a fila offline em memória; fechar o app sem internet perde o que não sincronizou. Documentar no README.
5. **Exclusão em cascata com `writeBatch`:** excluir animal apaga seus `manejos`, `pesagens` e `fotosAnimais/{id}`; excluir plantio apaga suas `atividades`. Lançamentos com `refId` **não** são apagados (histórico financeiro).
6. **Alerta de dose** *(decisão do designer, revisada após o builder check)*: agrupar os manejos de cada animal ativo por uma **chave de série** e considerar só o manejo de `data` mais recente de cada série:
   - `vermifugo` → chave `(animalId, 'vermifugo')` — produtores fazem **rodízio de vermífugos** para evitar resistência; qualquer vermífugo novo encerra o anterior.
   - `vacina` → chave `(animalId, 'vacina', produto normalizado)` — vacinas diferentes (raiva, clostridiose) são séries independentes. Produto normalizado = minúsculas, sem acento, sem espaços extras.
   - `medicamento` → chave `(animalId, 'medicamento', produto normalizado)`; só gera alerta se tiver `proximaData`.
   - O manejo mais recente da série está **atrasado** se `proximaData < hoje`, **próximo** se `hoje ≤ proximaData ≤ hoje+7`. Sem `proximaData` = série encerrada (é assim que o usuário fecha uma série).
   - Animais vendidos/mortos ou excluídos não geram alerta. O card do Painel se chama "Doses atrasadas" e inclui os três tipos.
7. **Perfil garantido:** após cadastro grava `usuarios/{uid}`; no login, se o documento não existir, cria a partir do que houver.
8. **Erros do Firebase traduzidos** para português (ex.: `auth/invalid-credential`, `auth/email-already-in-use`, `auth/weak-password`, `auth/invalid-email`, `auth/network-request-failed`, `auth/too-many-requests`, `permission-denied`), com mensagem genérica de fallback.
9. **Exclusão sempre com confirmação** (`Alert.alert`).
10. **WhatsApp:** normalizar para só dígitos com `55` + DDD; abrir com `Linking.openURL('https://wa.me/<numero>?text=<mensagem>')`, **sem** `canOpenURL`.
11. **Foto:** `expo-image-picker` → `expo-image-manipulator` (largura 300, compress 0.5, base64) → `fotosAnimais/{animalId}`. Se falhar, o animal é salvo sem foto.

## 9. Regras de segurança (resumo)

- Helper `isOwner()` = `request.auth != null && resource.data.uid == request.auth.uid`.
- Criar: `request.resource.data.uid == request.auth.uid`.
- Atualizar: dono **e** `uid` não muda.
- `usuarios/{uid}`: só o próprio `uid` lê/escreve.
- `anuncios`: leitura para qualquer autenticado; criar/editar/excluir só o dono.
- Validações de tipo nos campos críticos (`valorCentavos is int && > 0`, `status in [...]`, `brinco is string`).
- Arquivo `firestore.rules` versionado no repositório e colado no console.

## 10. Variáveis de ambiente e build

- `.env` local (no `.gitignore`) com `EXPO_PUBLIC_FIREBASE_API_KEY`, `..._AUTH_DOMAIN`, `..._PROJECT_ID`, `..._STORAGE_BUCKET`, `..._MESSAGING_SENDER_ID`, `..._APP_ID`. `.env.example` com as chaves vazias.
- **EAS não recebe o `.env`.** Cada variável é criada com `eas env:create --environment preview --visibility plaintext`, e o perfil `preview` do `eas.json` declara `"environment": "preview"` e `"android": { "buildType": "apk" }`.
- `app.json`: `name: "AGRO X"`, `slug: "agro-x"`, `version: "1.0.0"`, `android.package: "com.agrox.app"`, ícone e splash próprios.
- `src/config/firebase.js` falha com mensagem clara se alguma variável estiver ausente (em vez de tela branca silenciosa).

## 11. Camadas de construção

| # | Camada | Pronto quando | Requisitos |
|---|---|---|---|
| 0 | Projeto, Firebase, `.env`, navegação, Auth completo, Splash, Perfil/logout | Cadastro/login/logout/sessão funcionando no Expo Go | 1, 2, 7, 8, 9 |
| 1 | Rebanho: animais (CRUD + foto), manejos, pesagens, gráfico | CRUD de animais com lista em tempo real | 3, 4, 5 |
| ⚡ | **Primeiro APK pelo EAS** e teste no celular | Login + lista de animais funcionando no APK | APK |
| 2 | Financeiro + Painel (+ "marcar vendido" → lançamento) | Painel com alertas corretos | extras |
| 3 | Roça: plantios + atividades | CRUD de plantios | extras |
| 4 | Feira: anúncios + WhatsApp | Anúncio de um usuário aparece para outro | extras |
| 5 | Regras finais, acabamento, testes de utils, README com prints, APK final, Release `v1.0.0`, conta demo | Checklist do PDF todo marcado | 6, 10, entrega |

Se o tempo acabar, corta-se de baixo para cima (4 → 3 → 2), nunca as camadas 0, 1 e 5.

## 12. Organização no Git

- **Pedro** desenvolve o app e é o integrador da `main`; é dono do repositório GitHub, do projeto Firebase e da conta Expo/EAS.
- Branches por camada/módulo, em sequência (sem paralelismo): `feature/base`, `feature/auth`, `feature/rebanho`, `feature/financeiro-painel`, `feature/roca`, `feature/feira`, `feature/acabamento`. Cada uma integrada à `main` por merge ao fim da camada.
- Commits pequenos, mensagens no imperativo em português ("Adiciona tela de login").
- O PDF exige que **todos participem do código** e o professor pode ajustar a nota individual pelo GitHub. Os colegas devem ter commits de **trabalho que eles mesmos fizeram**. Tarefas reais e pequenas reservadas para eles (branch própria cada): `docs/readme` (README + prints), `feature/regras` (colar e testar `firestore.rules`), `feature/testes-utils` (testes de `utils/`), `chore/dados-demo` (conta demo com dados realistas), `feature/icone-splash` (ícone e splash).

## 13. Estrutura de pastas

```
agro-x/
  App.js
  app.json  eas.json  firestore.rules  .env.example  README.md
  docs/specs/2026-12-07-agro-x-design.md
  src/
    config/firebase.js
    contexts/AuthContext.js
    services/firestore.js        criar/atualizar/excluir/excluirEmCascata genéricos
    hooks/useColecao.js          onSnapshot filtrado por uid, com hasPendingWrites
    navigation/RootNavigator.js  AuthStack.js  AppTabs.js  (stacks por módulo)
    components/                  Campo, CampoData, Seletor, Botao, CartaoItem, Vazio,
                                 Carregando, GraficoBarras, CardResumo, BadgeAlerta
    screens/auth|inicio|rebanho|roca|financeiro|feira|perfil
    utils/datas.js  moeda.js  numeros.js  alertas.js  whatsapp.js  errosFirebase.js
    theme.js
  __tests__/utils/
```

## 14. Deixado para o construtor

- Categorias padrão de lançamento (sugestão: ração, vacina/remédio, semente, adubo, mão de obra, venda de animal, venda de produção, leite, outros).
- Textos de tela e estados vazios.
- Detalhes do layout de cada formulário.

## 15. Em aberto

- **Nomes dos integrantes** (para o README).
- **Prazo exato:** assumido "tudo pronto antes da apresentação de 08/12"; build final do EAS disparado ainda em 07/12 à noite.

## 16. Identidade visual e Design System

**Referências obrigatórias** (escolhidas pelo Pedro):
- **Logo:** `assets/brand/logo-agrox.jpg` — wordmark "AGRO" verde com efeito de vidro e "X" bicolor (metade verde, metade vermelha), sobre fundo creme.
- **Design system:** `docs/design/referencia-liquid-glass.html` — estilo "Liquid Glass · Areia Clara" (portal IFSertãoPE). Abrir no navegador para ver o comportamento. As cores verde/vermelho são as do Instituto Federal, as mesmas da logo.

### Tokens (valores exatos, vêm da referência)

| Token | Valor |
|---|---|
| `verde` (primária) | `#2F9E41` |
| `verdeClaro` (hover/gradiente) | `#34B54A` |
| `vermelho` (atenção, ponto ativo) | `#CD191E` |
| `areia50` / `areia100` / `areia200` / `areia300` | `#FAF8F4` / `#F6F2EA` / `#EFE9DE` / `#E5DDD0` |
| `trilha` (trilhas, switch desligado) | `#E8E2D5` |
| `texto` / `textoSecundario` / `textoTerciario` | `#1C1B18` / `#6E6A61` / `#9B968B` |
| `divisor` | `rgba(60,50,35,0.07)` |
| Fundo da tela | gradiente diagonal `#FFFFFF` → `#F6F2EA` (52%) → `#EFE9DE` |
| Vidro (superfície) | gradiente `rgba(255,255,255,0.84)` → `rgba(255,255,255,0.58)` |
| Bordas especulares | topo `rgba(255,255,255,0.96)`, esquerda `rgba(255,255,255,0.88)`, direita/baixo `rgba(218,210,196,0.48)` |
| Sombra | cor `rgb(60,50,35)`, opacidade 0.06, raio ~22, deslocamento y 10; `elevation` 2 no Android |
| Raios | card 28 · bloco interno/input 16 · pill/botão 999 |
| Fonte | Inter 400/500/600/700; títulos semibold com `letterSpacing` levemente negativo (−0.2) |

### Tradução para React Native (decisões)

- **Sem blur real.** `backdrop-filter` não existe no RN e o `BlurView` no Android é instável/pesado no APK. O "vidro" é: gradiente branco translúcido + bordas especulares + sombra suave, sobre o fundo areia — visualmente equivalente.
- **Fundo de tela (`FundoTela`):** gradiente do canvas + 3 "orbes" estáticos (círculos grandes, sem animação, sem blur): areia `rgba(234,224,208,0.75)` no topo-esquerda, verde suave `rgba(228,239,230,0.42)` à direita, rosado `rgba(245,228,228,0.36)` embaixo-esquerda.
- **Card de vidro (`CartaoVidro`):** raio 28, padding 20–24, conteúdo começa com **eyebrow** (11px, maiúsculas, `letterSpacing` 1.5, `textoTerciario`, semibold) e título (20–22px semibold).
- **KPI tile:** fundo `rgba(255,255,255,0.6)`, borda `divisor`, raio 16, rótulo 11px `textoSecundario`, valor 20px semibold, legenda 10px colorida (verde = bom, vermelho com ponto = atenção). Usado no Painel e no Resumo Financeiro.
- **Badge de status:** pill com ponto de 6px + texto 10–12px semibold; fundo da cor a 10% (`#2F9E41` → "Em dia"/"Ativo"; `#CD191E` → "Atrasado"/"Atenção").
- **Botões:** primário = pill verde, texto branco; secundário = pill de vidro (`rgba(255,255,255,0.65)` + bordas especulares); escuro = `#1C1B18` com texto branco (ações de destaque neutras); perigo = vermelho. Ao pressionar: escala 0.97.
- **Inputs:** raio 16, fundo `rgba(255,255,255,0.75)`, borda `divisor`; focado → borda verde; erro → borda e texto vermelhos.
- **Seletor (chips):** segmentado estilo filtro da referência: trilho `rgba(255,255,255,0.6)` com chips; o selecionado fica branco com sombra leve e texto primário.
- **Switch:** trilha `#E8E2D5`, ligado verde, polegar branco.
- **Barra de abas = Dock flutuante** (componente `DockTabBar`, passado como `tabBar` do bottom-tabs): pill de vidro flutuando ~20px acima da borda inferior, centralizada; ícones `Ionicons`; aba ativa com ícone na cor `texto` e **ponto vermelho `#CD191E` de 6px** embaixo; inativas em `textoSecundario`. O conteúdo das telas reserva espaço inferior para não ficar atrás do dock.
- **Vermelho é pontual:** alertas, ponto do dock, badge de atraso, o X da logo. Nunca como fundo de área grande.
- **Logo no app:** `logo-agrox.jpg` no topo do Login, Cadastro e Splash (o fundo creme da imagem combina com a areia; usar `resizeMode="contain"`). No Painel, cabeçalho em estilo "pill header" da referência: logo pequena + saudação + botão de Perfil.
- **Ícone e splash do APK** (Task 14): splash = logo centralizada sobre `#F6F2EA`; ícone = recorte quadrado da logo (o "X" bicolor ou o wordmark) sobre `#F6F2EA`, também usado como `adaptiveIcon`.
- **Modo escuro "Ardósia Quente"** da referência: fora do escopo (só tema claro "Areia Clara").
