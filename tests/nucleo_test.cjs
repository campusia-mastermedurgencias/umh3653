/* Pruebas del núcleo contra valores conocidos:  node tests/nucleo_test.cjs */
const N = require('../src/nucleo.js'); let f = 0; const ok = (c, m) => { if (!c) f++; console.log(c ? '✓' : '✕', m); };
/* vascular */
ok(N.itb(100, 125) === 0.8 && N.decisionVascular({duros: [], tobillo: 100, brazo: 125}) === 'angiotc' && N.decisionVascular({duros: [], tobillo: 117, brazo: 130}) === 'observar' && N.decisionVascular({duros: ['sangrado'], tobillo: 130, brazo: 130}) === 'quirofano', 'índice tobillo-brazo con corte en 0,9 y signos duros');
/* abdomen */
const A = o => N.decisionAbdomen({estable: true, fast: false, ...o});
ok(A({}) === 'tc' && A({fast: true}) === 'tc' && A({estable: false, fast: true}) === 'laparotomia' && A({estable: false}) === 'otraCausa' && A({peritonitis: true}) === 'laparotomia' && A({bala: true, estable: false}) === 'laparotomia', 'trauma abdominal: estabilidad, FAST, peritonitis y bala');
/* oclusión */
const O = o => N.decisionOclusion({isquemia: [], contraste: 'pend', horas: 12, ...o});
ok(O({}) === 'conservador' && O({isquemia: ['lactato']}) === 'cirugia' && O({contraste: 'colon', horas: 24}) === 'resuelve' && O({contraste: 'no', horas: 24}) === 'fracaso' && O({horas: 72}) === 'fracaso' && O({isquemia: ['fiebre'], contraste: 'colon'}) === 'cirugia', 'guías de Bolonia: isquemia, contraste y 72 h');
/* Mannheim */
ok(N.mpi({}) === 0 && N.mpi({edad: true, difusa: true, exudado: 'fecal'}) === 23 && N.mpi({edad: 1, mujer: 1, fallo: 1, tumor: 1, tiempo: 1, noColon: 1, difusa: 1, exudado: 'fecal'}) === 47 && N.mpiGrupo(20) === 'bajo' && N.mpiGrupo(21) === 'medio' && N.mpiGrupo(29) === 'medio' && N.mpiGrupo(30) === 'alto', 'índice de Mannheim: máximo 47 y cortes en 21 y 30');
/* presión abdominal */
ok([11, 12, 15, 16, 20, 21, 25, 26].map(N.gradoHIA).join() === '0,1,1,2,2,3,3,4' && N.ppa(80, 22) === 58 && N.estadoPIA(24, true) === 'sca' && N.estadoPIA(20, true) === 'hia' && N.estadoPIA(24, false) === 'hia' && N.estadoPIA(10, true) === 'normal', 'grados WSACS, perfusión y síndrome compartimental');
/* LRINEC */
const L = {pcr: 250, leuco: 18, hb: 12, na: 131, creat: 1.2, gluc: 150};
ok(N.lrinec(L) === 8 && N.lrinec({pcr: 100, leuco: 10, hb: 14, na: 140, creat: 1, gluc: 100}) === 0 && N.lrinec({pcr: 150, leuco: 26, hb: 10, na: 134, creat: 1.7, gluc: 181}) === 13 && N.lrinecRiesgo(5) === 'bajo' && N.lrinecRiesgo(6) === 'intermedio' && N.lrinecRiesgo(8) === 'alto', 'LRINEC: 0, 8 y 13 puntos; cortes en 6 y 8');
/* comunes */
ok(Math.abs(N.notaExamen([true, true, false, null]).nota - 10 * 1.75 / 4) < 1e-9, 'nota del simulacro: +1, −0,25 y 0');
const ev = N.bkt(0.2, true, 0.25); ok(ev > 0.2 && N.bkt(0.2, false, 0.25) < ev && N.conOlvido(0.9, 14) < 0.9, 'dominio: sube al acertar y baja con el tiempo');
const fi = N.filtraChivatazo('Piensa en la fórmula. La respuesta es 58 mmHg. ¿Qué harías tú?', [], [58]); ok(fi.quitadas === 1 && !/58/.test(fi.texto), 'el filtro quita la frase que revela la respuesta');
console.log(f ? f + ' FALLOS' : 'Todo correcto'); process.exit(f ? 1 : 0);
