import { test } from 'node:test';
import assert from 'node:assert/strict';
import { avisoDeveAparecer } from '../js/atualizacao.js';

test('aviso de atualização: só quando a versão nova chega com o app já aberto', () => {
  const abertoEm = 1_000_000;
  // Logo ao abrir: a tela já veio atualizada da internet, sem aviso.
  assert.equal(avisoDeveAparecer({ tinhaVersaoAntes: true, encontradaEm: abertoEm + 3000, abertoEm }), false);
  // App aberto há um tempo (voltou do segundo plano): avisa.
  assert.equal(avisoDeveAparecer({ tinhaVersaoAntes: true, encontradaEm: abertoEm + 10 * 60e3, abertoEm }), true);
  // Primeira vez que abre o app: nada a atualizar.
  assert.equal(avisoDeveAparecer({ tinhaVersaoAntes: false, encontradaEm: abertoEm + 10 * 60e3, abertoEm }), false);
});
