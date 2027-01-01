# umh3653 · Cirugía en la urgencia y emergencia médicas II

Seis laboratorios interactivos y un simulacro de examen para la asignatura 3653 del Máster Universitario en Medicina de Urgencias-Emergencias (UMH). Un solo fichero (`index.html`) que funciona en el navegador, sin cuenta y sin clave de IA. En español, inglés y portugués.

**Usar la app:** https://campusia-mastermedurgencias.github.io/umh3653/

> **Para aprender, no para atender.** Los casos son ficticios y las reglas, simplificaciones docentes. No sirve para decidir sobre pacientes reales ni debe contener datos de pacientes. Es una iniciativa de innovación docente, no una web oficial del máster.

## Qué hace

Cada laboratorio sigue el mismo ciclo: **predice**, **experimenta**, **explica** y **practica** con retos que genera y corrige el código. Cubren seis de las diez unidades de la guía; el triaje en catástrofes ya tiene laboratorio en la asignatura 3649 y la hemorragia digestiva, en la 3650.

| Laboratorio | Simulador | Fuente |
|---|---|---|
| Trauma vascular | Signos duros y blandos e índice tobillo-brazo: quirófano, angio-TC u observación | Feliciano et al. (2011) |
| Trauma abdominal | Estabilidad, FAST y hallazgos: laparotomía, TC o buscar otra fuente | ATLS, 9.ª ed. (2013) |
| Oclusión adherencial | Signos de isquemia, contraste hidrosoluble y horas de tratamiento conservador | ten Broek et al. (2018) |
| Peritonitis | Índice de peritonitis de Mannheim y grupos de riesgo | Billing et al. (1994) |
| Presión intraabdominal | Grados I a IV, presión de perfusión y síndrome compartimental | Kirkpatrick et al. (2013) |
| Partes blandas | Puntuación LRINEC y sus límites | Wong et al. (2004); Sartelli et al. (2014) |

El **simulacro** sigue las reglas de la guía: preguntas de cuatro opciones con una sola válida, −0,25 por fallo y 0 en blanco. La guía no fija el número de preguntas; la app usa 30. El examen (online) pesa el 60 % de la nota y la evaluación continuada (foros y seminarios), el 40 %. No es el examen oficial ni usa sus preguntas.

## Contenido y revisión

La guía de la UMH (curso 2026-27) no publica resultados de aprendizaje. La app usa como tales, copiados literalmente, sus tres objetivos y una de sus competencias específicas. **Temas, casos, retos, pistas y textos son propuestas pendientes de revisión por el profesorado.** El panel del profesorado permite descargar `labs.json`, corregirlo y volver a cargarlo.

## IA y privacidad

La IA es opcional. Con la clave del estudiante se activa un tutor socrático inspirado en Kestin et al. (2025, doi:10.1038/s41598-025-97652-6); el código elimina las frases que revelan la respuesta. Todo se guarda en el navegador. Solo con el tutor sale hacia el proveedor el reto y lo que se escribe, con los datos personales enmascarados y tras un aviso.

## Límites

- Las decisiones son simplificaciones de algoritmos publicados; no sustituyen a la valoración quirúrgica.
- El índice de Mannheim y la puntuación LRINEC orientan el riesgo; una LRINEC baja no descarta una fascitis necrotizante.
- La app no da dosis ni técnicas quirúrgicas.
- No se ha probado con estudiantes ni con claves de IA reales.

## Desarrollo

```bash
python3 build.py
node tests/nucleo_test.cjs && node tests/retos_test.cjs
python3 tests/smoke_test.py      # necesita Playwright; axe-core opcional
```

## Autoría

- Fernando Borrás Rocher ([0000-0002-5519-4573](https://orcid.org/0000-0002-5519-4573)), Universidad Miguel Hernández de Elche
- Antonio F. Compañ Rosique ([0000-0002-8166-396X](https://orcid.org/0000-0002-8166-396X)), Universidad Miguel Hernández de Elche
- Asunción Candela Gomis ([0000-0002-7493-5218](https://orcid.org/0000-0002-7493-5218)), Universidad Miguel Hernández de Elche
- Alberto Miñano Pérez (ORCID pendiente), Universidad Miguel Hernández de Elche
- Valentín Núñez Rodríguez (ORCID pendiente), Universidad Miguel Hernández de Elche

## Investigación

La app no produce por sí sola evidencia publicable. Para publicar resultados hacen falta la aprobación del OEP de la UMH, consentimiento informado y, idealmente, un prerregistro en OSF.

## Licencia

MIT. Véase `LICENSE`.
