const TIPOS = { plano: 'Plano', estrategia: 'Estratégia' };
const FASES = { ideia: 'Ideias', andamento: 'Em andamento', concluido: 'Concluídos' };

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

if (typeof module !== 'undefined') module.exports = { progresso, lerPassos, validar, juntar, sincronizar };
