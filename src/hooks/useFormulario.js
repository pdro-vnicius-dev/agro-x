import { useCallback, useState } from 'react';

// Estado de formulário simples: valores por campo + erros por campo.
// mudar('campo') devolve o aoMudar do Campo e apaga o erro daquele campo ao digitar.
// definir(valores | (atuais) => valores) troca vários campos de uma vez (ex.: trocar o tipo).
export default function useFormulario(valoresIniciais) {
  const [valores, setValores] = useState(valoresIniciais);
  const [erros, setErros] = useState({});

  const mudar = useCallback(
    (campo) => (valor) => {
      setValores((atuais) => ({ ...atuais, [campo]: valor }));
      setErros((atuais) => (atuais[campo] ? { ...atuais, [campo]: null } : atuais));
    },
    [],
  );

  return { valores, erros, setErros, mudar, definir: setValores };
}
