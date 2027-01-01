"""Prueba de la interfaz de umh3653 con Chromium e IA simulada:  AXE=/ruta/axe.min.js python3 tests/smoke_test.py [carpeta_capturas]"""
import asyncio, json, os, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from forja_test import Harness
ROOT = pathlib.Path(__file__).resolve().parent.parent; CAP = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
AXE = pathlib.Path(os.environ.get('AXE', '/tmp/ax/node_modules/axe-core/axe.min.js')); LABS = ['vascular', 'abdomen', 'oclusion', 'peritonitis', 'pia', 'lrinec']; ok = True
def check(n, c, x=''):
    global ok; ok &= bool(c); print('✓' if c else '✕', n, x if not c else '')
FUGA = ''
EXPL = {'vascular': 'Con un signo duro como la hemorragia pulsátil se va al quirófano; el índice es tobillo entre brazo y por debajo de 0,9 se pide angio-TC; si no, observación seriada.', 'abdomen': 'Primero la estabilidad hemodinámica; inestable con FAST positiva es laparotomía; con FAST negativa hay que buscar en tórax o pelvis; estable va a TC.', 'oclusion': 'Con isquemia o estrangulación se opera; el contraste hidrosoluble que llega al colon en 24 horas predice resolución; a las 72 horas sin resolver, cirugía.', 'peritonitis': 'El exudado fecal suma 12 y el fallo de órgano 7; la edad mayor de 50 y la difusa también suman; los grupos cortan en 21, 29 y 30.', 'pia': 'Hay hipertensión desde 12 y los grados cortan en 16, 21 y 25; la perfusión es PAM menos PIA; el síndrome es más de 20 con disfunción.', 'lrinec': 'La PCR de 150 suma 4; los tramos son 6 intermedio y 8 alto; usa sodio, creatinina y glucosa, pero no descarta: manda la clínica.'}
async def reply(prov, system, user, info): return ('t', 'Piensa en qué protege cada elemento del diseño. ' + FUGA + ' ¿Qué harías primero?')
async def axe(p, donde):
    await p.wait_for_timeout(600)                                         # fin de la transición de entrada
    if not AXE.exists(): return print('  (sin axe-core: accesibilidad no comprobada)')
    if not await p.evaluate("typeof axe!=='undefined'"): await p.evaluate(AXE.read_text())
    v = await p.evaluate("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target.join(' ')+' '+(n.any[0]?.message||'')).join(' | ')))")
    check('accesibilidad AA: ' + donde, not v, '\n     ' + '\n     '.join(v))
async def main():
    global FUGA
    async with Harness(ROOT/'index.html', reply) as h:
        p = h.page; cap = lambda n: h.shot(str(CAP/(n + '.png'))) if CAP else asyncio.sleep(0)
        if CAP: CAP.mkdir(parents=True, exist_ok=True)
        check('CSP bloquea otros orígenes', await h.csp_bloquea()); check('español por defecto', await p.evaluate('LANG') == 'es'); check('no faltan traducciones', await h.faltan_traducciones() == [], str(await h.faltan_traducciones()))
        check('cinco autores, tres con ORCID enlazado', await p.locator('.fa-autor').count() == 5 and await p.locator('.fa-autor a.fa-orcid').count() == 3); await cap('inicio'); await axe(p, 'inicio')
        await h.ctx.set_offline(True)                                   # todo lo que sigue, sin red
        for i, l in enumerate(LABS):
            await p.evaluate(f"go(hubDe('{l}'))"); check(f'{l}: simulador bloqueado hasta predecir', await p.locator(f'#sim-{l} .fa-velo').count() == 1)
            await p.locator(f'#reto-{l} [data-r]').first.click(); await p.click(f'#reto-{l} [data-conf="2"]'); await p.click(f'#reto-{l} [data-act=predice]')
            S = f'#sim-{l} '
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            setv = lambda k, v: p.evaluate(f"(()=>{{const i=document.querySelector('{S}[data-k={k}]');i.value={v};i.dispatchEvent(new Event('input'))}})()")
            if l == 'vascular':
                tx = await p.inner_text('#vOut'); check('110/125 → índice 0,88, angio-TC', '0,88' in tx and 'Angio-TC' in tx, tx)
                await setv('tob', 125); check('125/125 → observación', 'Observación' in await p.inner_text('#vOut'))
                await p.check(S + '[data-c=d][data-ck=sangrado]'); check('hemorragia pulsátil → quirófano', 'Quirófano' in await p.inner_text('#vOut'))
            elif l == 'abdomen':
                check('inestable con FAST positiva → laparotomía', 'Laparotomía' in await p.inner_text('#aOut'))
                await p.click(S + '[data-k=fast][data-v="0"]'); check('FAST negativa → otra fuente', 'otra fuente' in await p.inner_text('#aOut'))
                await p.click(S + '[data-k=est][data-v="1"]'); check('estable → TC', 'TC abdominal' in await p.inner_text('#aOut'))
                await p.check(S + '[data-c=r][data-ck=evisceracion]'); check('evisceración → laparotomía', 'Laparotomía' in await p.inner_text('#aOut'))
            elif l == 'oclusion':
                check('sin isquemia ni contraste a las 12 h → conservador', 'Seguir con el tratamiento' in await p.inner_text('#oOut'))
                await p.click(S + '[data-k=con][data-v=colon]'); check('contraste en colon → resolución', 'Probable resolución' in await p.inner_text('#oOut'))
                await p.click(S + '[data-k=con][data-v=no]'); check('no llega al colon → fracaso', 'Fracaso' in await p.inner_text('#oOut'))
                await p.check(S + '[data-c=s][data-ck=lactato]'); check('lactato elevado → cirugía urgente', 'Cirugía urgente' in await p.inner_text('#oOut'))
            elif l == 'peritonitis':
                check('sin factores → 0, riesgo bajo', 'riesgo bajo' in await p.inner_text('#pOut'))
                for k in ['edad', 'difusa']: await p.check(S + f'[data-c=f][data-ck={k}]')
                await p.click(S + '[data-k=ex][data-v=fecal]'); tx = await p.inner_text('#pOut'); check('edad, difusa y fecal → 23, intermedio', '23 / 47' in tx and 'intermedio' in tx, tx)
                await p.check(S + '[data-c=f][data-ck=fallo]'); check('más fallo de órganos → 30, alto', 'riesgo alto' in await p.inner_text('#pOut'))
            elif l == 'pia':
                tx = await p.inner_text('#iaOut'); check('18 mmHg y PAM 75 → grado II, perfusión 57', 'Grado II' in tx and '57 mmHg' in tx and 'sin síndrome' in tx, tx)
                await setv('pia', 24); await p.click(S + '[data-k=dis][data-v="1"]'); check('24 mmHg con disfunción → síndrome', 'Síndrome compartimental abdominal' in await p.inner_text('#iaOut'))
                await setv('pia', 10); check('10 mmHg → sin hipertensión', 'Sin hipertensión' in await p.inner_text('#iaOut'))
            elif l == 'lrinec':
                tx = await p.inner_text('#lOut'); check('PCR 180, leucocitos 18, Hb 12,5, Na 133 → LRINEC 8, alto', 'LRINEC 8' in tx and 'riesgo alto' in tx, tx)
                await setv('pcr', 100); check('PCR 100 → LRINEC 4, bajo', 'riesgo bajo' in await p.inner_text('#lOut'))
            await cap(f'lab{i+1}_{l}'); await axe(p, l + ' (simulador)')
            await p.click(f'#reto-{l} [data-act=comprobado]'); await p.fill(f'#expl-{l}', EXPL.get(l, 'Porque hay riesgo inmediato y cada minuto de tiempo cuenta, el sistema y los recursos deben ajustarse.')); await p.click(f'#reto-{l} [data-act=guardaExpl]')
            check(f'{l}: detecta conceptos', await p.locator(f'#exc-{l} .fa-chip.ok').count() >= 1); await p.click(f'#reto-{l} [data-act=aPractica]')
            for k in range(6):                                          # acierta seis retos
                tipo, sol = await p.evaluate(f"[lab('{l}').cur.reto.tipo, lab('{l}').cur.reto.ok]")
                if tipo == 'num': await p.fill(f'#num-{l}', str(sol).replace('.', ','))
                else: await p.click(f'#reto-{l} [data-r="{str(sol).lower()}"]')
                await p.click(f'#reto-{l} [data-act=responde]')
                if not await p.locator(f'#reto-{l} .fa-fb.ok').count(): check(f'{l}: reto {k} aceptado', False)
                if k < 5: await p.click(f'#reto-{l} [data-act=siguiente]')
            await axe(p, l + ' (práctica)')
        check('36 retos acertados y laboratorios completados', await p.evaluate('hechas().length') == 6)
        # examen
        await p.evaluate('go(HEX)'); await p.click('#exIni'); await cap('examen'); await axe(p, 'examen')
        for i in range(30):
            okk = await p.evaluate("preguntaEx(S.examen.qs[S.examen.resp.length]).ok")
            if i < 15: await p.click(f'[data-ex="{okk}"]'); await p.click('#exOk')
            elif i < 23: await p.click(f'[data-ex="{(okk+1)%4}"]'); await p.click('#exOk')
            else: await p.click('#exBl')
            if i == 10: await p.wait_for_timeout(500); await p.reload(); await p.wait_for_timeout(500); await p.evaluate('go(HEX)'); check('el examen continúa tras recargar', await p.evaluate('S.examen.resp.length') == 11)
        check('nota: 15 bien, 8 mal, 7 en blanco = 4,33', '4,33' in await p.inner_text('#exNota'), await p.inner_text('#exNota')); await cap('nota'); await axe(p, 'nota')
        for n, i in (('ruta', 1), ('progreso', 2), ('profesorado', 'HPROF')): await p.evaluate(f'go({i})'); await cap(n); await axe(p, n)
        await h.ctx.set_offline(False)
        # tutor: la IA intenta revelar la respuesta
        await p.evaluate("localStorage.setItem('ia_openai_key','sk-test');localStorage.setItem(APP+'_prov','openai');const L0=lab('pia');L0.cur={reto:nuevoReto('pia','grado',77),motivo:'nueva',shown:Date.now(),pistas:0,resp:null,res:null};go(hubDe('pia'))")
        FUGA = 'La respuesta es ' + await p.evaluate("okTxt(lab('pia').cur.reto)") + '.'
        await p.fill('#tin-pia', 'No sé, mi correo es ana@umh.es'); await p.click('#tutor-pia [data-tut=envia]'); await p.wait_for_selector('#mEnvio.on'); await p.check('#envioOk'); await p.click('#envioSi'); await h.esp("S.tutor.pia&&S.tutor.pia.msgs.length===2")
        tx = await p.inner_text('#tmsgs-pia'); check('el código quita la frase que revela la respuesta', 'La respuesta es' not in tx and 'cada elemento del diseño' in tx, tx); check('el correo sale enmascarado', 'ana@umh.es' not in h.seen[-1]['user']); check('el tutor tiene prohibido orientar casos reales', 'paciente real' in h.seen[-1]['system'])
        # idiomas: todas las pantallas
        for l in ('en', 'pt', 'es'):
            await h.idioma(l); mal = []
            for i in range(await p.evaluate('HPROF') + 1):
                await p.evaluate(f'go({i})'); tx = await p.evaluate("document.querySelector('.screen.on').innerText")
                if 'undefined' in tx or '[object' in tx or 'NaN' in tx or '∞' in tx: mal.append(i)
                if l == 'en' and any(w in tx for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige')): mal.append((i, [w for w in (' paciente', 'Laboratorio', 'Siguiente', ' fármaco', 'Dosis ', 'Elige') if w in tx]))
            check(f'todas las pantallas en {l}', not mal, str(mal)); check(f'sin huecos de traducción ({l})', await h.faltan_traducciones() == [])
        cas = {}                                                        # casillas de los simuladores en cada idioma (regresión: rt(x, clave) las dejaba en español)
        for lg in ('es', 'en'):
            await h.idioma(lg); cas[lg] = []
            for l in LABS: await p.evaluate(f"go(hubDe('{l}'))"); cas[lg] += await p.evaluate(f"[...document.querySelectorAll('#sim-{l} .fa-chk')].map(e=>e.innerText.trim())")
        igual = [a for a, b in zip(cas['es'], cas['en']) if a == b]; check(f"casillas de los simuladores traducidas ({len(cas['en'])})", len(cas['es']) == len(cas['en']) and not igual, str(igual))
        await h.idioma('en'); await p.evaluate("go(hubDe('lrinec'))"); await cap('en_lrinec'); await h.idioma('es')
        # móvil
        await p.set_viewport_size({'width': 375, 'height': 800}); mal = []
        for i in range(await p.evaluate('HPROF') + 1):
            await p.evaluate(f'go({i})'); w = await p.evaluate('document.documentElement.scrollWidth')
            if w > 376: mal.append((i, w))
            if i in (0, 3, 4, 7): await cap(f'movil_{i}')
        check('sin desborde en móvil (375 px)', not mal, str(mal))
        await p.evaluate("S.labs={};guarda();go(0)"); await p.click('#btnEjemplo'); await p.wait_for_timeout(500); check('ejemplo de demostración', await p.evaluate('MODO_DEMO'))
        check('sin errores de página', not h.errors, str(h.errors[:5]))
        cdp = await h.ctx.new_cdp_session(p); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': 4}); await p.reload(); t = await p.evaluate("performance.getEntriesByType('navigation')[0].domContentLoadedEventEnd"); check(f'gama baja (CPU ×4): lista en {t/1000:.1f} s', t < 3000)
    print('TODO CORRECTO' if ok else 'HAY FALLOS'); sys.exit(0 if ok else 1)
asyncio.run(main())
