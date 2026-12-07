import { ESPECIES } from '../../src/constantes';
import {
  TODAS,
  alertaPorAnimal,
  compararBrinco,
  filtrarAnimais,
  montarAnimal,
  rotuloDe,
  validarAnimal,
  valoresIniciaisAnimal,
} from '../../src/utils/animais';

const animal = (over) => ({
  id: over.brinco,
  especie: 'caprino',
  sexo: 'femea',
  status: 'ativo',
  ...over,
});

describe('compararBrinco', () => {
  test('números em ordem numérica, não alfabética', () => {
    const brincos = ['10', '2', '1', '012', '100'];
    expect([...brincos].sort(compararBrinco)).toEqual(['1', '2', '10', '012', '100']);
  });

  test('mistura de letras e números, sem diferenciar maiúsculas', () => {
    const brincos = ['b-2', 'A-10', 'a-2', 'B-1'];
    expect([...brincos].sort(compararBrinco)).toEqual(['a-2', 'A-10', 'B-1', 'b-2']);
  });
});

describe('filtrarAnimais', () => {
  const rebanho = [
    animal({ brinco: '10', nome: 'Mimosa' }),
    animal({ brinco: '2', nome: 'Estrela', especie: 'ovino' }),
    animal({ brinco: '7', nome: 'Pé de Pano', status: 'vendido' }),
    animal({ brinco: '3', especie: 'ovino', status: 'morto' }),
    animal({ brinco: 'A1', nome: 'Joaninha', especie: 'bovino' }),
  ];
  const brincos = (lista) => lista.map((a) => a.brinco);

  test('padrão: só ativos, todas as espécies, ordenados por brinco', () => {
    expect(brincos(filtrarAnimais(rebanho))).toEqual(['2', '10', 'A1']);
  });

  test('filtra por espécie e por status', () => {
    expect(brincos(filtrarAnimais(rebanho, { especie: 'ovino' }))).toEqual(['2']);
    expect(brincos(filtrarAnimais(rebanho, { especie: 'ovino', status: 'morto' }))).toEqual(['3']);
    expect(brincos(filtrarAnimais(rebanho, { especie: TODAS, status: 'vendido' }))).toEqual(['7']);
  });

  test('busca no brinco e no nome, sem acento nem maiúscula', () => {
    expect(brincos(filtrarAnimais(rebanho, { busca: '  mimo ' }))).toEqual(['10']);
    expect(brincos(filtrarAnimais(rebanho, { busca: 'a1' }))).toEqual(['A1']);
    expect(brincos(filtrarAnimais(rebanho, { busca: 'pe de', status: 'vendido' }))).toEqual(['7']);
    expect(brincos(filtrarAnimais(rebanho, { busca: '1' }))).toEqual(['10', 'A1']);
  });

  test('animal sem nome não quebra a busca', () => {
    expect(brincos(filtrarAnimais(rebanho, { busca: 'x', status: 'morto' }))).toEqual([]);
  });

  test('não altera a lista recebida', () => {
    const copia = [...rebanho];
    filtrarAnimais(rebanho);
    expect(rebanho).toEqual(copia);
  });
});

describe('alertaPorAnimal', () => {
  const alerta = (animalId, proximaData) => ({ animalId, proximaData });

  test('conta por animal; atrasado tem prioridade sobre próximo', () => {
    expect(
      alertaPorAnimal({
        atrasados: [alerta('a1', '2026-11-01'), alerta('a1', '2026-11-20')],
        proximos: [alerta('a1', '2026-12-10'), alerta('a2', '2026-12-09'), alerta('a2', '2026-12-12')],
      }),
    ).toEqual({
      a1: { tipo: 'atrasado', quantidade: 2 },
      a2: { tipo: 'proximo', quantidade: 2 },
    });
  });

  test('sem alertas, objeto vazio', () => {
    expect(alertaPorAnimal({ atrasados: [], proximos: [] })).toEqual({});
  });
});

describe('validarAnimal', () => {
  test('brinco e sexo são obrigatórios', () => {
    expect(validarAnimal({ brinco: '   ', sexo: null })).toEqual({
      brinco: 'Informe o brinco.',
      sexo: 'Escolha o sexo.',
    });
  });

  test('com brinco e sexo está tudo certo', () => {
    expect(validarAnimal({ brinco: '012', sexo: 'macho' })).toEqual({});
  });
});

describe('montarAnimal', () => {
  const FORMULARIO = {
    brinco: ' 012 ',
    nome: ' Mimosa ',
    especie: 'caprino',
    raca: '  ',
    sexo: 'femea',
    nascimento: '2025-03-10',
    status: 'ativo',
    previsaoParto: '2027-01-15',
    obs: ' Mansa \n',
  };

  test('novo animal: textos sem espaços nas pontas, opcionais vazios viram null, sem foto', () => {
    expect(montarAnimal(FORMULARIO)).toEqual({
      brinco: '012',
      nome: 'Mimosa',
      especie: 'caprino',
      raca: null,
      sexo: 'femea',
      nascimento: '2025-03-10',
      status: 'ativo',
      previsaoParto: '2027-01-15',
      obs: 'Mansa',
      temFoto: false,
    });
  });

  test('previsão de parto só para fêmea', () => {
    expect(montarAnimal({ ...FORMULARIO, sexo: 'macho' }).previsaoParto).toBeNull();
    expect(montarAnimal({ ...FORMULARIO, previsaoParto: null }).previsaoParto).toBeNull();
  });

  test('datas vazias viram null', () => {
    expect(montarAnimal({ ...FORMULARIO, nascimento: '' }).nascimento).toBeNull();
  });

  test('temFoto: true com foto nova; edição sem foto nova não mexe no campo', () => {
    expect(montarAnimal(FORMULARIO, { fotoNova: true }).temFoto).toBe(true);
    expect(montarAnimal(FORMULARIO, { edicao: true, fotoNova: true }).temFoto).toBe(true);
    expect(montarAnimal(FORMULARIO, { edicao: true })).not.toHaveProperty('temFoto');
  });

  test('nunca monta animal sem brinco', () => {
    expect(() => montarAnimal({ ...FORMULARIO, brinco: '  ' })).toThrow(/brinco/i);
  });
});

describe('valoresIniciaisAnimal', () => {
  test('novo animal: caprino ativo, sexo a escolher, textos vazios', () => {
    expect(valoresIniciaisAnimal()).toEqual({
      brinco: '',
      nome: '',
      especie: 'caprino',
      raca: '',
      sexo: null,
      nascimento: null,
      status: 'ativo',
      previsaoParto: null,
      obs: '',
    });
  });

  test('edição: parte do documento salvo (null vira texto vazio nos campos de texto)', () => {
    expect(
      valoresIniciaisAnimal({
        id: 'a1',
        uid: 'u1',
        brinco: '012',
        nome: null,
        especie: 'ovino',
        raca: 'Santa Inês',
        sexo: 'macho',
        nascimento: '2025-03-10',
        status: 'vendido',
        previsaoParto: null,
        obs: null,
        temFoto: true,
      }),
    ).toEqual({
      brinco: '012',
      nome: '',
      especie: 'ovino',
      raca: 'Santa Inês',
      sexo: 'macho',
      nascimento: '2025-03-10',
      status: 'vendido',
      previsaoParto: null,
      obs: '',
    });
  });
});

describe('rotuloDe', () => {
  test('acha o rótulo do valor; desconhecido volta o próprio valor', () => {
    expect(rotuloDe(ESPECIES, 'caprino')).toBe('Caprino');
    expect(rotuloDe(ESPECIES, 'lhama')).toBe('lhama');
    expect(rotuloDe(ESPECIES, null)).toBe('');
  });
});
