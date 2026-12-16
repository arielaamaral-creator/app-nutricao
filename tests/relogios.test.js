import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseWorkoutFile, plataforma, RELOGIOS } from '../js/relogios.js';

test('GPX: duração, distância e tipo', () => {
  const gpx = `<?xml version="1.0"?><gpx><trk><name>Corrida da manhã</name><type>running</type><trkseg>
    <trkpt lat="-23.5500" lon="-46.6300"><time>2026-12-16T09:00:00Z</time></trkpt>
    <trkpt lat="-23.5590" lon="-46.6300"><time>2026-12-16T09:30:00Z</time></trkpt>
  </trkseg></trk></gpx>`;
  const op = parseWorkoutFile('corrida.gpx', gpx);
  assert.equal(op.tipo, 'treino'); assert.equal(op.atividade, 'corrida'); assert.equal(op.minutos, 30);
  assert.equal(op.distanciaKm, 1); assert.equal(op.kcal, null);
});

test('TCX: soma as voltas, calorias e FC', () => {
  const tcx = `<TrainingCenterDatabase><Activities><Activity Sport="Biking"><Id>x</Id>
    <Lap StartTime="2026-12-16T07:00:00Z"><TotalTimeSeconds>1200</TotalTimeSeconds><DistanceMeters>8000</DistanceMeters><Calories>200</Calories><AverageHeartRateBpm><Value>130</Value></AverageHeartRateBpm><Track><Trackpoint><DistanceMeters>99999</DistanceMeters></Trackpoint></Track></Lap>
    <Lap StartTime="2026-12-16T07:20:00Z"><TotalTimeSeconds>1200</TotalTimeSeconds><DistanceMeters>7000</DistanceMeters><Calories>180</Calories><AverageHeartRateBpm><Value>140</Value></AverageHeartRateBpm></Lap>
  </Activity></Activities></TrainingCenterDatabase>`;
  const op = parseWorkoutFile('pedal.tcx', tcx);
  assert.equal(op.atividade, 'bike'); assert.equal(op.minutos, 40); assert.equal(op.kcal, 380);
  assert.equal(op.distanciaKm, 15); assert.equal(op.fcMedia, 135);
  assert.equal(op.inicio, '2026-12-16T07:00:00.000Z');
});

function fitSessao({ inicioUtc, seg, metros, kcal, sport, sub, fc }) {
  const campos = [[2, 4, 0x86], [5, 1, 0x00], [6, 1, 0x00], [7, 4, 0x86], [8, 4, 0x86], [9, 4, 0x86], [11, 2, 0x84], [16, 1, 0x02]];
  const def = [0x40, 0, 0, 18, 0, campos.length, ...campos.flat()];
  const d = new DataView(new ArrayBuffer(1 + 4 + 1 + 1 + 4 + 4 + 4 + 2 + 1));
  let p = 0;
  d.setUint8(p++, 0x00);
  d.setUint32(p, Math.round((inicioUtc - Date.UTC(1989, 11, 31)) / 1000), true); p += 4;
  d.setUint8(p++, sport); d.setUint8(p++, sub);
  d.setUint32(p, seg * 1000, true); p += 4; d.setUint32(p, seg * 1000, true); p += 4;
  d.setUint32(p, metros * 100, true); p += 4; d.setUint16(p, kcal, true); p += 2; d.setUint8(p++, fc);
  const corpo = new Uint8Array([...def, ...new Uint8Array(d.buffer)]);
  const h = new DataView(new ArrayBuffer(14));
  h.setUint8(0, 14); h.setUint8(1, 0x20); h.setUint32(4, corpo.length, true);
  [...'.FIT'].forEach((c, i) => h.setUint8(8 + i, c.charCodeAt(0)));
  const out = new Uint8Array(14 + corpo.length + 2);
  out.set(new Uint8Array(h.buffer)); out.set(corpo, 14);
  return out.buffer;
}

test('FIT: lê o resumo do treino (musculação)', () => {
  const buf = fitSessao({ inicioUtc: Date.UTC(2026, 11, 16, 18, 0), seg: 3000, metros: 0, kcal: 310, sport: 10, sub: 20, fc: 118 });
  const op = parseWorkoutFile('treino.FIT', buf);
  assert.equal(op.atividade, 'musculacao'); assert.equal(op.minutos, 50); assert.equal(op.kcal, 310);
  assert.equal(op.distanciaKm, null); assert.equal(op.fcMedia, 118);
  assert.equal(op.inicio, '2026-12-16T18:00:00.000Z');
});

test('arquivo estranho dá erro claro', () => {
  assert.throws(() => parseWorkoutFile('foto.jpg', 'xyz'), /Formato não reconhecido/);
  assert.throws(() => parseWorkoutFile('a.fit', new ArrayBuffer(20)), /não parece/);
});

test('plataforma e marcas', () => {
  assert.equal(plataforma('Mozilla (iPhone; CPU iPhone OS 18_0)'), 'iphone');
  assert.equal(plataforma('Mozilla (Linux; Android 15)'), 'android');
  assert.equal(plataforma('Mozilla (Linux; Android 15)', true), 'apk');
  assert.equal(plataforma('Mozilla (Windows NT 10.0)'), 'pc');
  assert.ok(RELOGIOS.length >= 10);
  for (const r of RELOGIOS) assert.ok(r.android || r.iphone, r.id);
});
