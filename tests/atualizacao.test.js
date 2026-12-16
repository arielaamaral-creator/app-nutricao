import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { versaoDoSw, temVersaoNova } from '../js/atualizacao.js';

test('lê a versão do sw.js de verdade', () => {
  const v = versaoDoSw(readFileSync(new URL('../sw.js', import.meta.url), 'utf8'));
  assert.match(v, /^nutri-v\d+/);
});

test('aviso só quando a versão do site é diferente da que abriu', () => {
  assert.equal(temVersaoNova('nutri-v1-a', 'nutri-v2-b'), true);
  assert.equal(temVersaoNova('nutri-v1-a', 'nutri-v1-a'), false);
  assert.equal(temVersaoNova(null, 'nutri-v2-b'), false); // ainda não sabia a versão
  assert.equal(temVersaoNova('nutri-v1-a', null), false); // sem internet
});
