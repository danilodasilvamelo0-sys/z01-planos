const TIPOS = { plano: 'Plano', estrategia: 'Estratégia' };
const FASES = { ideia: 'Ideias', andamento: 'Em andamento', concluido: 'Concluídos' };

const MODELOS = [
  { titulo: 'Sair das dívidas', tipo: 'plano', objetivo: 'Quitar tudo, uma dívida por vez, sem criar novas.',
    passos: ['Listar cada dívida com valor, juros e parcela', 'Separar as que têm os juros mais altos', 'Pedir desconto ou renegociar', 'Definir um valor fixo por mês para quitar', 'Quitar a primeira e passar o valor dela para a próxima'] },
  { titulo: 'Reserva de emergência', tipo: 'plano', objetivo: 'Juntar de 3 a 6 meses do custo de vida.',
    passos: ['Calcular o custo mensal da casa', 'Definir a meta total', 'Escolher onde guardar com resgate rápido', 'Agendar o depósito para o dia do pagamento', 'Revisar o valor a cada 3 meses'] },
  { titulo: 'Tirar um projeto do papel', tipo: 'plano', objetivo: 'Colocar a menor versão útil no ar e melhorar com o uso.',
    passos: ['Escrever em uma frase para quem é e o que resolve', 'Cortar tudo que não é essencial', 'Montar a primeira versão', 'Mostrar para 5 pessoas e anotar as dúvidas', 'Corrigir e divulgar'] },
  { titulo: 'Conseguir mais clientes', tipo: 'estrategia', objetivo: 'Testar poucos canais e investir no que der resultado.',
    passos: ['Descrever o cliente ideal', 'Definir a oferta e o preço', 'Escolher 2 canais de divulgação', 'Testar cada canal por 2 semanas', 'Comparar custo e vendas', 'Dobrar no melhor e parar o pior'] },
  { titulo: 'Análise SWOT', tipo: 'estrategia', objetivo: 'Enxergar a situação antes de decidir.',
    passos: ['Listar 3 forças', 'Listar 3 fraquezas', 'Listar 3 oportunidades', 'Listar 3 ameaças', 'Escolher uma ação que use uma força em uma oportunidade'] },
  { titulo: 'Foco de 90 dias', tipo: 'estrategia', objetivo: 'Uma meta só, medida toda semana.',
    passos: ['Escolher uma única meta com número', 'Dividir em 3 marcos de 30 dias', 'Definir a tarefa mais importante de cada semana', 'Revisar todo domingo', 'Fechar o ciclo e anotar o que aprendeu'] },
  { titulo: 'Aprender algo novo', tipo: 'plano', objetivo: 'Aprender fazendo, com horário fixo.',
    passos: ['Definir o que quer saber fazer no final', 'Escolher um único curso ou livro', 'Reservar 30 minutos por dia', 'Fazer um projeto pequeno', 'Ensinar ou mostrar para alguém'] },
  { titulo: 'Plano B', tipo: 'estrategia', objetivo: 'Saber o que fazer antes do problema acontecer.',
    passos: ['Listar o que pode dar errado', 'Marcar o mais provável e o mais grave', 'Definir o sinal de alerta de cada um', 'Escrever a reação para cada sinal', 'Preparar hoje o que der para preparar'] },
];

const progresso = p => p.passos.length
  ? Math.round(100 * p.passos.filter(s => s.feito).length / p.passos.length)
  : p.fase === 'concluido' ? 100 : 0;

// Uma linha por passo; passo que já existia mantém a marcação de feito.
function lerPassos(texto, antigos = []) {
  const sobra = [...antigos];
  return texto.split('\n').map(l => l.trim()).filter(Boolean).map(t => {
    const i = sobra.findIndex(s => s.texto === t);
    return { texto: t, feito: i >= 0 && sobra.splice(i, 1)[0].feito };
  });
}

// Valida dados vindos de arquivo ou do navegador. Lança erro em vez de descartar em silêncio.
function validar(dados) {
  if (!Array.isArray(dados)) throw new Error('o arquivo não é uma lista de planos');
  const texto = v => typeof v === 'string' ? v : '';
  return dados.map((p, i) => {
    if (!p || !texto(p.id) || !texto(p.titulo).trim()) throw new Error(`item ${i + 1} sem título ou identificador`);
    return {
      id: p.id, titulo: p.titulo,
      mudou: Number.isSafeInteger(p.mudou) ? p.mudou : 0, excluido: p.excluido === true,
      tipo: Object.hasOwn(TIPOS, p.tipo) ? p.tipo : 'plano',
      fase: Object.hasOwn(FASES, p.fase) ? p.fase : 'ideia',
      prazo: /^\d{4}-\d{2}-\d{2}$/.test(p.prazo) ? p.prazo : '',
      objetivo: texto(p.objetivo), notas: texto(p.notas),
      passos: (Array.isArray(p.passos) ? p.passos : []).filter(s => s && texto(s.texto)).map(s => ({ texto: s.texto, feito: s.feito === true })),
    };
  });
}

// Restaurar soma: o backup vence nos planos repetidos e nenhum outro é apagado.
const juntar = (atuais, backup) => [...new Map([...atuais, ...backup].map(p => [p.id, p])).values()];

// Em cada plano vale a mudança mais recente. Excluídos continuam na lista, só marcados, para a exclusão chegar aos outros aparelhos.
// shortcut: compara o relógio dos aparelhos, trocar por versão do servidor se mais de uma pessoa editar.
function sincronizar(locais, nuvem) {
  const mapa = new Map(locais.map(p => [p.id, p]));
  for (const n of nuvem) if (!mapa.has(n.id) || n.mudou > mapa.get(n.id).mudou) mapa.set(n.id, n);
  const naNuvem = new Map(nuvem.map(n => [n.id, n.mudou]));
  return { planos: [...mapa.values()], enviar: locais.filter(p => !naNuvem.has(p.id) || p.mudou > naNuvem.get(p.id)) };
}

if (typeof module !== 'undefined') module.exports = { MODELOS, TIPOS, progresso, lerPassos, validar, juntar, sincronizar };
