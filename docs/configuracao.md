# Configuração do AGRO X: Firebase, regras e APK

Guia passo a passo para o Pedro. Todos os comandos são iguais no PowerShell do Windows. Rode tudo na pasta do projeto (`C:\Users\pedro\Projetos\agro-x`).

## 1. Criar o projeto no Firebase

1. Abra https://console.firebase.google.com e clique em **Adicionar projeto**. Nome sugerido: `agro-x`. Pode desligar o Google Analytics.
2. **Authentication**: menu Build, Authentication, **Vamos começar**, aba **Sign-in method**, escolha **E-mail/senha**, ative a primeira chave (e-mail/senha, não o link) e **Salvar**.
3. **Firestore Database**: Build, Firestore Database, **Criar banco de dados**.
   - Edição Standard.
   - Local: `southamerica-east1` (São Paulo). Não dá para mudar depois.
   - Modo de **produção** (as regras reais entram no passo 2).
4. **App Web**: na página inicial do projeto, clique no ícone `</>`, apelido `agro-x`, **não** marque o Firebase Hosting, **Registrar app**. A tela mostra um objeto `firebaseConfig`.
5. Crie o arquivo `.env` (copie de `.env.example`) e preencha os 6 valores do `firebaseConfig`:

   ```powershell
   Copy-Item .env.example .env
   ```

   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=<apiKey>
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=<authDomain>
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=<projectId>
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=<storageBucket>
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=<messagingSenderId>
   EXPO_PUBLIC_FIREBASE_APP_ID=<appId>
   ```

   Sem aspas e sem espaços. O `.env` está no `.gitignore`: não vai para o GitHub.
6. Reinicie o Expo limpando o cache, para ele ler o `.env`:

   ```powershell
   npx expo start -c
   ```

## 2. Publicar as regras de segurança

1. Firebase, Firestore Database, aba **Regras**.
2. Apague tudo, cole o conteúdo inteiro de `firestore.rules` (na raiz do projeto) e clique em **Publicar**.
3. Teste rápido no **Rules Playground** (botão na mesma tela):
   - Tipo de simulação: `get`. Caminho: `/databases/(default)/documents/animais/abc`.
   - Marque **Autenticado** e informe qualquer UID (por exemplo `teste123`).
   - **Executar**. Resultado esperado: **Permitido** (o documento não existe, e isso precisa ser permitido para o app não receber "permissão negada" ao abrir um animal criado offline).
   - Repita sem marcar Autenticado em uma coleção com dados reais: o esperado é **Negado**.

## 3. Verificar no app

Com `npx expo start -c` rodando e o app aberto (Expo Go ou emulador), confira, sem nenhuma mensagem de "permissão negada":

- [ ] Criar uma conta nova e entrar.
- [ ] Criar um animal (com brinco).
- [ ] Editar esse animal (mudar nome ou status).
- [ ] Adicionar uma foto ao animal.
- [ ] Registrar um manejo (vacina, vermífugo ou medicamento).
- [ ] Registrar uma pesagem (peso maior que zero).
- [ ] Excluir a pesagem, o manejo e por fim o animal (com a foto).
- [ ] Criar um animal e abrir o detalhe dele logo em seguida, mesmo sem internet (modo avião): a tela abre sem erro.
- [ ] Com a tela de detalhe de um animal criado em modo avião aberta, desligue o modo avião e espere sincronizar: não pode aparecer "permissão negada" (é a corrida que a regra R12 resolve).

Se algo der "permissão negada", confira no Firebase, aba Regras, se o texto publicado é idêntico ao `firestore.rules`.

## 4. Configurar o EAS

O EAS Build compila o app na nuvem da Expo. Use sempre `npx eas-cli@latest` (não precisa instalar nada globalmente).

1. Crie uma conta grátis em https://expo.dev/signup.
2. Entre na conta e vincule o projeto:

   ```powershell
   npx eas-cli@latest login
   npx eas-cli@latest init
   ```

   O `init` cria o projeto no Expo e grava `extra.eas.projectId` e `owner` no `app.json`. Faça commit dessa mudança.
3. **O `.env` NÃO é enviado ao EAS.** O build na nuvem não enxerga esse arquivo (ele não está no Git). Por isso as 6 variáveis precisam ser criadas no EAS, uma por vez, no ambiente `preview` (o mesmo nome usado em `eas.json`). Troque cada `<valor>` pelo valor do `.env`:

   ```powershell
   npx eas-cli@latest env:create --name EXPO_PUBLIC_FIREBASE_API_KEY --value <valor> --environment preview --visibility plaintext
   npx eas-cli@latest env:create --name EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN --value <valor> --environment preview --visibility plaintext
   npx eas-cli@latest env:create --name EXPO_PUBLIC_FIREBASE_PROJECT_ID --value <valor> --environment preview --visibility plaintext
   npx eas-cli@latest env:create --name EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET --value <valor> --environment preview --visibility plaintext
   npx eas-cli@latest env:create --name EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID --value <valor> --environment preview --visibility plaintext
   npx eas-cli@latest env:create --name EXPO_PUBLIC_FIREBASE_APP_ID --value <valor> --environment preview --visibility plaintext
   ```

   Para gerar o build do perfil `production` mais tarde, crie as mesmas 6 variáveis com `--environment production`.

   Esses valores são públicos por natureza (vão dentro do app); quem protege os dados são as regras do passo 2.
4. Confira:

   ```powershell
   npx eas-cli@latest env:list --environment preview
   ```

   Devem aparecer **6 variáveis**.

## 5. Gerar o APK

1. Faça commit de tudo (inclusive `eas.json` e a mudança do `app.json`) e dê push.
2. Rode o build:

   ```powershell
   npx eas-cli@latest build -p android --profile preview
   ```

   Na primeira vez, aceite a criação da keystore (chave de assinatura) gerenciada pelo EAS.
3. Acompanhe a fila no terminal ou em https://expo.dev, no projeto, aba **Builds**. No plano grátis a fila pode demorar.
4. Ao terminar, o terminal mostra o link do `.apk`; ele também aparece na página do build no expo.dev (botão **Install** / **Download**). Abra o link no celular Android, baixe e instale (permita "instalar apps desconhecidos" quando o Android pedir).

**Plano B** (se a fila passar de ~2 h): compilar localmente. Precisa do Android Studio instalado (SDK e JDK).

1. Confira que o `.env` está preenchido (passo 1.5): o prebuild e o build local leem o `.env` da pasta do projeto.
2. Gere a pasta nativa e compile a variante **release**:

   ```powershell
   npx expo prebuild -p android
   cd android
   .\gradlew.bat assembleRelease
   ```

3. O APK fica em `android\app\build\outputs\apk\release\app-release.apk`. Copie para o celular e instale.

Importante: use **release**, não debug. O APK debug não leva o JavaScript embutido e, no celular, mostra a tela vermelha "Unable to load script". O release gerado pelo prebuild é assinado com a chave de debug, então instala normalmente.

Alternativa pelo Android Studio: abra a pasta `android`, vá em **Build, Select Build Variant**, escolha `release` no módulo `app` e depois **Build, Build Bundle(s) / APK(s), Build APK(s)** (os nomes dos menus podem mudar entre versões; o comando do Gradle acima evita isso).

A pasta `android` é gerada (o projeto usa geração nativa contínua) e já está no `.gitignore`, então não vai para o Git. Pode apagá-la depois de copiar o APK.

## 6. Testar no celular real

- [ ] Instalar o APK.
- [ ] Cadastrar uma conta (conta A), fechar o app por completo e reabrir: continua logado (sessão mantida).
- [ ] Criar um animal na conta A.
- [ ] Sair da conta A e criar/entrar com uma **segunda conta (B)**: a lista de animais está vazia e o animal de A não aparece.
- [ ] Voltar para a conta A: o animal continua lá.

## 7. Roteiro de testes no celular

Roteiro completo para rodar no celular real, com o APK instalado (seção 5), organizado por módulo. Use duas contas (A e B) e, quando pedido, o modo avião. Marque cada item ao concluir; qualquer "permissão negada", tela branca ou erro vermelho é problema.

### Conta e navegação

- [ ] Sem o `.env` configurado no build, o app mostra o cartão "Firebase não configurado" (não uma tela branca).
- [ ] Primeira abertura: Splash (logo e indicador verde) e depois o Login.
- [ ] "Entrar" com tudo vazio mostra "Informe o e-mail." e "Informe a senha." sob os campos.
- [ ] Criar conta: vazio mostra erros nos campos; WhatsApp "1234" mostra "WhatsApp inválido"; senha "123" pede pelo menos 6 caracteres; confirmação diferente mostra "As senhas não conferem."
- [ ] Cadastrar de verdade (WhatsApp `(87) 99999-1234`): cai nas abas, com o ponto vermelho em Início. O Painel mostra "Olá, {nome}" e "propriedade · município".
- [ ] No Firebase, `usuarios/{uid}` tem `uid`, `nome`, `propriedade`, `municipio`, `whatsapp: "5587999991234"`, `criadoEm` e `atualizadoEm` (sem senha nem e-mail).
- [ ] Perfil (ícone de pessoa): mostra os dados com o WhatsApp formatado. Mudar só o município e salvar mostra "Perfil salvo" e o Painel acompanha. Salvar sem mudar nada mostra "Nada para salvar".
- [ ] Fechar o app por completo e reabrir: continua logado, sem piscar o Login.
- [ ] Nas 5 abas: o ponto vermelho acompanha a aba ativa, tocar em Início estando no Perfil volta ao Painel e nada fica escondido atrás do dock ou do cabeçalho.
- [ ] Senha errada: "E-mail ou senha incorretos." Perfil, Sair, confirmar: volta ao Login. Entrar com a senha certa funciona.
- [ ] Esqueci a senha: o alerta "E-mail enviado" aparece e o e-mail chega em português (veja o spam).
- [ ] E-mail já cadastrado mostra "Este e-mail já está cadastrado."; em modo avião mostra "Sem conexão com a internet."
- [ ] Já logado, em modo avião, fechar e reabrir: entra nas abas em até uns 4 s, o Painel mostra "Olá!" e o Perfil mostra "Dados ainda não carregados" (sem formulário vazio). Ao desligar o modo avião, em até uns 10 s os dados chegam ("Tentar de novo" adianta).
- [ ] Duas contas: sair da A e entrar na B; as listas da B estão vazias e nada da A aparece. Voltar para a A: os dados dela continuam lá.

### Rebanho

- [ ] Cadastrar 3 animais (um com foto da galeria). Cada um aparece na hora, sem recarregar. Com brincos `1`, `2` e `10`, a ordem é 1, 2, 10.
- [ ] Digitar na busca do Rebanho (por brinco e por nome, com e sem acento e maiúsculas: "estrela" acha "Estrêla") e ordenar com 2 ou mais brincos. Isso usa `String.prototype.normalize` do Hermes, que o `expo export` não testa.
- [ ] Validação: brinco vazio mostra "Informe o brinco."; sem sexo mostra "Escolha o sexo."; "Previsão de parto" só aparece para Fêmea; tocar duas vezes em Salvar cria só um animal.
- [ ] Foto: escolher uma foto da galeria (usa o image manipulator) e conferir a miniatura no detalhe; cancelar a galeria não muda nada; os outros animais mostram a patinha. No Firebase, `fotosAnimais/<mesmo id>` tem `base64` de uns 20 a 40 KB.
- [ ] Data: escolher a data (nascimento e previsão de parto) pelo seletor.
- [ ] Editar: o título é "Editar animal" e o formulário vem preenchido; salvar sem mexer na foto mantém a foto.
- [ ] Filtros de espécie e situação (padrão Ativo; "Vendido" mostra só os vendidos).
- [ ] O botão "+" fica acima do dock, sem cobri-lo, e o último animal rola acima dele (teste com navegação por gestos e por 3 botões, se possível).
- [ ] Excluir pede confirmação; cancelar mantém o animal; confirmar remove animal, foto, manejos e pesagens (confira no console).
- [ ] Modo avião, criar um animal: a tela volta na hora e o item mostra "sincronizando". Sem fechar nada, abrir o detalhe dele e só então desligar o modo avião: ele sincroniza e não aparece "permissão negada".
- [ ] Manejo (detalhe do animal, "+ Manejo", Vacina "Raiva"): escolher a data e a próxima data pelo seletor. Próxima data no passado mostra o selo "1 dose atrasada" no detalhe, no Rebanho e no Painel.
- [ ] Novo manejo da mesma vacina ("raiva", com ou sem acento e maiúsculas) com próxima data no futuro: o selo atrasado some. Próxima data nos próximos 7 dias mostra "1 dose próxima". "Limpar" a próxima data encerra a série.
- [ ] Editar um manejo e excluí-lo (pede confirmação).
- [ ] Pesagens: com 3 pesagens (por exemplo 20, 22 e 25 kg em datas diferentes) aparece o gráfico com datas DD/MM e "Ganho médio: X g/dia" (confira: (último menos primeiro) / dias × 1000). Peso "0", vazio ou "abc" dá erro; "32,5" é aceito e volta como 32,5 ao editar. Com 9 ou mais, o gráfico mostra só as 8 últimas; com 1, mostra "precisa de 2 pesagens em dias diferentes".
- [ ] Modo avião: criar manejo e pesagem mostra "sincronizando". Excluir o animal ainda offline e reconectar: manejos e pesagens somem do Firestore.

### Roça

- [ ] Roça vazia mostra "Cadastrar plantio". Criar com o chip "Feijão", área `1,5`, local, data de plantio e previsão de colheita em 10 dias (todas as datas pelo seletor).
- [ ] Sem cultura, área 0 ou área "abc": erros ao lado dos campos.
- [ ] Lista: padrão "não colhidos"; subtítulo "Feijão · 1,5 ha · Colheita prevista dd/mm/aaaa"; filtros Planejado, Plantado, Colhido e Todos.
- [ ] Editar: limpar área, local e previsão e salvar apaga os valores.
- [ ] Detalhe: "+ Atividade" (com data pelo seletor), editar e excluir atividade; as mais recentes primeiro.
- [ ] O Painel mostra a colheita quando a previsão cai nos próximos 30 dias, e ela some ao marcar como colhido.
- [ ] "Registrar venda da colheita" abre o lançamento (Entrada, Venda de produção, "Venda de Feijão", data de hoje); ao salvar, volta ao Resumo Financeiro.
- [ ] Excluir o plantio: confirma, volta à lista, as atividades somem no Firestore e os lançamentos já feitos permanecem.
- [ ] Modo avião: criar e excluir mostra "sincronizando" e não trava.

### Financeiro

- [ ] Vazio mostra "Novo lançamento". Criar Entrada `1.234,56` (Outros) e Saída `200` (Ração): os cards mostram R$ 1.234,56 (verde), R$ 200,00 (vermelho) e saldo R$ 1.034,56 (verde).
- [ ] Digitar `1.500` como valor: a lista mostra R$ 1.500,00 (e `12.5` vira R$ 12,50). Isso vale também para o preço da Feira.
- [ ] Os botões ‹ e › trocam o mês (de janeiro volta para dezembro do ano anterior). O filtro de origem (Rebanho, Roça, Geral) filtra só a lista.
- [ ] Saída maior que a entrada: saldo negativo em texto vermelho, sem fundo vermelho.
- [ ] No formulário, trocar o tipo troca as categorias e limpa a incompatível. Valor vazio ou 0 mostra erro. A data usa o seletor.
- [ ] Editar um lançamento e excluir (pede confirmação).
- [ ] Rebanho, animal ativo, "Marcar como vendido": confirma e abre o lançamento preenchido (Entrada, Venda de animal, "Venda do animal <brinco>"). Digitar o valor e salvar volta ao Resumo Financeiro (não a outra aba).
- [ ] O animal vendido sai do filtro "Ativos" (aparece em "Vendido") e o botão de venda não aparece mais no detalhe dele.
- [ ] Vender um animal e **cancelar** o formulário do lançamento: o animal continua "vendido" e dá para corrigir em Editar, Situação.
- [ ] Deixar um lançamento em edição aberto no Financeiro e vender um animal ou uma colheita: abre um lançamento novo preenchido, sem os dados do lançamento antigo, e salvar não sobrescreve o antigo.

### Painel

- [ ] Os números batem com o que foi cadastrado (animais por espécie, partos, colheitas, saldo do mês).
- [ ] Uma vacina com próxima data vencida mostra "Doses atrasadas" = 1 (em vermelho) com a linha abaixo; tocar abre o animal e voltar leva à lista do Rebanho.
- [ ] Excluir esse animal zera o card e, no Firestore, não sobra manejo nem pesagem com aquele `animalId`.
- [ ] Cada card leva ao módulo certo: Animais e Partos para o Rebanho, Colheitas para a Roça, Saldo para o Financeiro.
- [ ] Com o fundo de orbes (círculos de cor desfocados) visível atrás das telas: renderiza sem falha e sem atrapalhar a leitura.

### Feira

- [ ] Conta A com WhatsApp no Perfil: Feira, "+", título, preço e unidade, Salvar. O anúncio aparece em Todos e Meus (com "sincronizando" por instantes).
- [ ] Preço em branco ou 0 mostra "A combinar"; `12,50` com kg mostra "R$ 12,50 / kg"; `2.000` mostra R$ 2.000,00.
- [ ] Editar e desligar "ativo": some de Todos e continua em Meus com "Inativo".
- [ ] Conta sem WhatsApp: o "+" mostra "Cadastre seu WhatsApp no Perfil para anunciar"; o botão abre o Perfil e, depois de salvar o número e voltar, o formulário abre.
- [ ] Logo após o login em modo avião (perfil não carregado): aparece "Dados do perfil ainda não carregados" com "Tentar de novo", nunca o aviso do WhatsApp.
- [ ] Feira com duas contas: a B vê o anúncio ativo da A em Todos, sem Editar nem Excluir; "Chamar no WhatsApp" abre o `wa.me` com o número da A e a mensagem "Olá! Vi seu anúncio ... no AGRO X." A A vê Editar e Excluir no próprio anúncio (Excluir pede confirmação).
- [ ] Busca por título (sem diferenciar acentos) e chips de categoria funcionam nas duas abas.

### Verificações de execução (o `expo export` não pega)

- [ ] Busca e ordenação do Rebanho com 2 ou mais brincos (Hermes `normalize`).
- [ ] Seletor de data aberto e usado em todo formulário com data (animal, manejo, pesagem, plantio, atividade, lançamento).
- [ ] Escolher uma foto (image manipulator).
- [ ] Orbes do fundo renderizando.
- [ ] Criar em modo avião, abrir o detalhe e reconectar, sem "permissão negada".
- [ ] Feira com duas contas.
- [ ] Digitar `1.500` como valor e ver R$ 1.500,00.
- [ ] Vender um animal e cancelar o lançamento: o animal fica "vendido" e é corrigível em Editar, Situação.
