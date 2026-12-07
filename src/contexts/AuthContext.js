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

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [perfil, setPerfil] = useState(null);
  // true até o primeiro onAuthStateChanged (e o perfil dele): é o que evita piscar o Login.
  const [carregando, setCarregando] = useState(true);

  // Durante o cadastro, o listener espera o perfil criado com os dados do formulário em vez de
  // criar um perfil padrão ao mesmo tempo (as duas gravações disputariam o mesmo documento).
  const cadastroPendente = useRef(null);

  useEffect(() => {
    let rodada = 0;
    const cancelar = onAuthStateChanged(auth, async (novoUser) => {
      const estaRodada = ++rodada;
      let novoPerfil = null;
      if (novoUser) {
        try {
          novoPerfil = await (cadastroPendente.current ?? garantirPerfil(novoUser));
        } catch (e) {
          // Sem perfil (ex.: offline na abertura) o app segue; o Perfil recria ao salvar.
          console.warn('Perfil não carregado:', e?.code ?? e?.message ?? e);
        }
      }
      // Outro evento de login/logout chegou enquanto o perfil carregava: este ficou velho.
      if (estaRodada !== rodada) return;
      setUser(novoUser);
      setPerfil(novoPerfil);
      setCarregando(false);
    });
    return cancelar;
  }, []);

  const entrar = useCallback(async (email, senha) => {
    const { user: logado } = await signInWithEmailAndPassword(auth, email.trim(), senha);
    return logado;
  }, []);

  const cadastrar = useCallback(
    async ({ nome, propriedade, municipio, whatsapp, email, senha }) => {
      let concluir;
      cadastroPendente.current = new Promise((resolver) => {
        concluir = resolver;
      });
      let perfilCriado = null;
      try {
        const { user: novo } = await createUserWithEmailAndPassword(auth, email.trim(), senha);
        // garantirPerfil filtra os campos e normaliza o WhatsApp (só dígitos, 55+DDD).
        perfilCriado = await garantirPerfil(novo, { nome, propriedade, municipio, whatsapp });
        return perfilCriado;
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
      // Se o perfil não carregou no login, garante o documento (com criadoEm) antes do merge.
      const base = perfil ?? (await garantirPerfil(atual, dados));
      await salvarPerfil(atual.uid, dados);
      // Mesmo tratamento que o serviço aplicou ao gravar (campos filtrados, WhatsApp normalizado).
      setPerfil({ ...base, ...prepararPerfil(dados) });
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
    }),
    [user, perfil, carregando, entrar, cadastrar, sair, recuperarSenha, atualizarPerfil],
  );

  return <AuthContext value={valor}>{children}</AuthContext>;
}

export function useAuth() {
  const valor = useContext(AuthContext);
  if (!valor) throw new Error('useAuth precisa estar dentro de <AuthProvider>.');
  return valor;
}
