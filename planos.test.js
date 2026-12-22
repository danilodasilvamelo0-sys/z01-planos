// Rodar: node planos.test.js
const assert = require('node:assert');
const { MODELOS, TIPOS, progresso, lerPassos, validar, juntar, sincronizar } = require('./planos.js');

const plano = { id: 'a', mudou: 1, excluido: false, titulo: 'A', tipo: 'plano', fase: 'ideia', prazo: '2027-01-31', objetivo: '', notas: '', passos: [{ texto: 'x', feito: true }, { texto: 'y', feito: false }] };

assert.equal(progresso(plano), 50);
assert.equal(progresso({ passos: [], fase: 'concluido' }), 100);
assert.deepEqual(lerPassos(' y \n\nx\nx', plano.passos), [{ texto: 'y', feito: false }, { texto: 'x', feito: true }, { texto: 'x', feito: false }]);

assert.deepEqual(validar([plano]), [plano]);
assert.equal(validar([{ ...plano, tipo: 'constructor', prazo: 'ontem' }])[0].tipo, 'plano');
assert.throws(() => validar({}));
assert.throws(() => validar([{ id: 'a' }]));

assert.deepEqual(juntar([plano, { id: 'b' }], [{ ...plano, titulo: 'novo' }]).map(p => p.titulo ?? p.id), ['novo', 'b']);
const v = (id, mudou, excluido = false) => ({ id, mudou, excluido });
assert.deepEqual(sincronizar([v('a', 2), v('b', 1), v('c', 5), v('igual', 1)], [v('a', 1), v('b', 3, true), v('d', 1), v('igual', 1)]), {
  planos: [v('a', 2), v('b', 3, true), v('c', 5), v('igual', 1), v('d', 1)],
  enviar: [v('a', 2), v('c', 5)],
});
assert(MODELOS.every(m => TIPOS[m.tipo] && m.passos.length));
console.log('ok');
