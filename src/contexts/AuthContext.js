import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';

import { auth } from '../config/firebase';
import { garantirPerfil, salvarPerfil } from '../services/usuarios';
import { prepararPerfil } from '../utils/perfil';

// E-mail de redefinição de senha em português.
auth.languageCode = 'pt-BR';

// Quanto o Splash espera o perfil antes de entrar mesmo assim (a leitura segue em segundo plano).
export const ESPERA_MAXIMA_PERFIL_MS = 4000;
// Enquanto há usuário sem perfil (ex.: abriu offline), tenta ler de novo nesse intervalo.
export const INTERVALO_NOVA_TENTATIVA_MS = 10000;

const esperar = (ms) =>
  new Promise((resolver) => {
    setTimeout(resolver, ms);
  });

function erroPerfilNaoCarregado() {
  const erro = new Error('Perfil ainda não carregado.');
  erro.code = 'perfil/nao-carregado';
  return erro;
}

const AuthContext = createContext(null);

// `perfil === null` com `user` presente = perfil ainda não carregado (não "perfil vazio").
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [perfil, setPerfil] = useState(null);
  // true até o primeiro onAuthStateChanged (e o perfil dele, com limite): evita piscar o Login.
  const [carregando, setCarregando] = useState(true);

  // Promessa do perfil que o cadastrar está criando com os dados do formulário. Enquanto existe,
  // ninguém mais cria o perfil (um perfil padrão ao mesmo tempo disputaria o mesmo documento).
  const cadastroPendente = useRef(null);
  // { uid, dados } de um cadastro cuja conta foi criada mas o perfil não: a nova tentativa usa
  // esses dados em vez do perfil padrão.
  const dadosDoCadastro = useRef(null);
  // { uid, promessa } da leitura em andamento: uma por vez, quem chamar de novo espera a mesma.
  const cargaAtual = useRef(null);

  // Lê (ou cria) o perfil e o publica no contexto se o usuário ainda for o mesmo.
  const carregarPerfil = useCallback((alvo) => {
    if (cadastroPendente.current) return cadastroPendente.current;
    if (cargaAtual.current?.uid === alvo.uid) return cargaAtual.current.promessa;

    const doCadastro = dadosDoCadastro.current;
    const iniciais = doCadastro?.uid === alvo.uid ? doCadastro.dados : undefined;
    const promessa = garantirPerfil(alvo, iniciais)
      .then((carregado) => {
        if (dadosDoCadastro.current?.uid === alvo.uid) dadosDoCadastro.current = null;
        if (auth.currentUser?.uid === alvo.uid) setPerfil(carregado);
        return carregado;
      })
      .finally(() => {
        if (cargaAtual.current?.promessa === promessa) cargaAtual.current = null;
      });
    cargaAtual.current = { uid: alvo.uid, promessa };
    return promessa;
  }, []);

  useEffect(() => {
    let rodada = 0;
    const cancelar = onAuthStateChanged(auth, async (novoUser) => {
      const estaRodada = ++rodada;
      if (!novoUser) {
        cargaAtual.current = null;
        dadosDoCadastro.current = null;
        setUser(null);
        setPerfil(null);
        setCarregando(false);
        return;
      }
      try {
        // O Painel já abre com o nome; com rede lenta, entra depois do limite e o perfil chega
        // quando a leitura terminar. Se falhar (ex.: offline), as novas tentativas cuidam.
        await Promise.race([carregarPerfil(novoUser), esperar(ESPERA_MAXIMA_PERFIL_MS)]);
      } catch (e) {
        console.warn('Perfil não carregado:', e?.code ?? e?.message ?? e);
      }
      // Outro evento de login/logout chegou enquanto o perfil carregava: este ficou velho.
      if (estaRodada !== rodada) return;
      setUser(novoUser);
      setCarregando(false);
    });
    return cancelar;
  }, [carregarPerfil]);

  // Perfil que não carregou (ex.: app aberto offline) se recupera sozinho na mesma sessão.
  useEffect(() => {
    if (!user || perfil) return undefined;
    const timer = setInterval(() => {
      carregarPerfil(user).catch(() => {});
    }, INTERVALO_NOVA_TENTATIVA_MS);
    return () => clearInterval(timer);
  }, [user, perfil, carregarPerfil]);

  const recarregarPerfil = useCallback(async () => {
    const atual = auth.currentUser;
    if (!atual) return null;
    return carregarPerfil(atual);
  }, [carregarPerfil]);

  const entrar = useCallback(async (email, senha) => {
    const { user: logado } = await signInWithEmailAndPassword(auth, email.trim(), senha);
    return logado;
  }, []);

  const cadastrar = useCallback(
    async ({ nome, propriedade, municipio, whatsapp, email, senha }) => {
      const dados = { nome, propriedade, municipio, whatsapp };
      let concluir;
      cadastroPendente.current = new Promise((resolver) => {
        concluir = resolver;
      });
      let novo = null;
      let perfilCriado = null;
      try {
        const credencial = await createUserWithEmailAndPassword(auth, email.trim(), senha);
        novo = credencial.user;
        // garantirPerfil filtra os campos e normaliza o WhatsApp (só dígitos, 55+DDD).
        perfilCriado = await garantirPerfil(novo, dados);
        // Só publica se a conta ainda é a mesma (logout + outro login durante a escrita lenta).
        if (auth.currentUser?.uid === novo.uid) setPerfil(perfilCriado);
        return perfilCriado;
      } catch (e) {
        if (novo) {
          // A conta existe e já está logada; só o perfil falhou. As novas tentativas usam os
          // dados digitados, e a tela avisa "conta criada" em vez de "não foi possível criar".
          dadosDoCadastro.current = { uid: novo.uid, dados };
          e.contaCriada = true;
        }
        throw e;
      } finally {
        cadastroPendente.current = null;
        concluir(perfilCriado);
      }
    },
    [],
  );

  const sair = useCallback(() => signOut(auth), []);

  const recuperarSenha = useCallback((email) => sendPasswordResetEmail(auth, email.trim()), []);

  const atualizarPerfil = useCallback(
    async (dados) => {
      const atual = auth.currentUser;
      if (!atual) throw new Error('Nenhum usuário conectado.');
      // Sem o perfil lido, o merge poria campos em branco por cima do que está salvo.
      if (!perfil) throw erroPerfilNaoCarregado();
      await salvarPerfil(atual.uid, dados);
      // Mesmo tratamento que o serviço aplicou ao gravar (campos filtrados, WhatsApp normalizado).
      setPerfil((anterior) => (anterior ? { ...anterior, ...prepararPerfil(dados) } : anterior));
    },
    [perfil],
  );

  const valor = useMemo(
    () => ({
      user,
      perfil,
      carregando,
      entrar,
      cadastrar,
      sair,
      recuperarSenha,
      atualizarPerfil,
      recarregarPerfil,
    }),
    [
      user,
      perfil,
      carregando,
      entrar,
      cadastrar,
      sair,
      recuperarSenha,
      atualizarPerfil,
      recarregarPerfil,
    ],
  );

  return <AuthContext value={valor}>{children}</AuthContext>;
}

export function useAuth() {
  const valor = useContext(AuthContext);
  if (!valor) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return valor;
}
