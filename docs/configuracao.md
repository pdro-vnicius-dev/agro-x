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
