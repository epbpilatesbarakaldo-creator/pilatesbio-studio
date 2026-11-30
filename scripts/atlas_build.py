"""Genera src/data/anatomiaAmpliada.ts a partir de scripts/atlas/*.txt y valida contra el modelo 3D."""
import glob, json, re, struct
datos = json.load(open('src/data/pilatesbio-data.json', encoding='utf-8'))
vocab = set(datos['vocabulario_tags'])
b = open('public/anatomia.glb', 'rb').read()
l = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + l])
nombres = {((n.get('extras') or {}).get('name') or n.get('name') or '') for n in j['nodes']} - {''}
existentes = set(re.findall(r"^  [mh]\('(\w+)'", open('src/data/anatomy.ts', encoding='utf-8').read(), re.M))
VISTAS = {'anterior', 'posterior', 'lateral', 'lumbopelvico', 'escapular', 'rodilla'}
out, za, errores = [], {}, []

def pares(txt):
    r = []
    for p in txt.split(';;'):
        k, v = p.split(':', 1); r.append([k.strip(), v.strip()])
    return r

for f in sorted(glob.glob('scripts/atlas/*.txt')):
    for n, linea in enumerate(open(f, encoding='utf-8'), 1):
        linea = linea.strip()
        if not linea or linea.startswith('#'): continue
        art = 'articulaciones' in f
        c = [x.strip() for x in linea.split(' | ', 10 if art else 17)]
        if art:
            assert len(c) == 11, (f, n, len(c))
            id_, nombre, region, vista, an, bi, pa, test, claves, tags, rx = c
            e = {'id': id_, 'nombre': nombre, 'tipo': 'Hueso y articulación', 'capa': 'osea', 'region': region, 'vista': vista,
                 'anatomia': pares(an), 'biomecanica': pares(bi), 'patologia': pares(pa)}
        else:
            assert len(c) == 18, (f, n, len(c), linea[:50])
            id_, nombre, capa, region, vista, o, i, inerv, conc, exc, iso, inh, acort, hiper, test, claves, tags, rx = c
            e = {'id': id_, 'nombre': nombre, 'tipo': 'Músculo', 'capa': 'superficial' if capa == 's' else 'profunda', 'region': region, 'vista': vista,
                 'anatomia': [['Origen', o], ['Inserción', i], ['Inervación', inerv], ['Plano', 'Superficial' if capa == 's' else 'Profundo']],
                 'biomecanica': [['Concéntrica', conc], ['Excéntrica', exc], ['Isométrica / estabilizadora', iso]],
                 'patologia': [['Inhibido o débil', inh], ['Acortado', acort], ['Hiperactivo o sobrecargado', hiper]]}
        e['test'] = [t.strip() for t in test.split(';;')]
        e['claves'] = [k.strip() for k in claves.split(',') if k.strip()]
        e['tags'] = [t.strip() for t in tags.split(',') if t.strip()]
        if id_ in existentes or any(x['id'] == id_ for x in out): errores.append(f'id duplicado {id_}')
        if vista not in VISTAS: errores.append(f'vista {id_} {vista}')
        for t in e['tags']:
            if t not in vocab: errores.append(f'tag {id_} {t}')
        coinciden = [nm for nm in nombres if re.search(rx, nm, re.I)]
        if not coinciden: errores.append(f'regex sin coincidencias {id_}: {rx}')
        za[id_] = rx
        out.append(e)

print('nuevas:', len(out), '· músculos:', sum(e['tipo'] == 'Músculo' for e in out), '· articulaciones:', sum(e['tipo'] != 'Músculo' for e in out))
if errores: print('\n'.join(errores)); raise SystemExit(1)
ts = ('// Generado por scripts/atlas_build.py a partir de scripts/atlas/*.txt. No editar a mano.\n'
      "import type { Estructura } from './anatomy';\n\n"
      f'export const ESTRUCTURAS_EXTRA: Estructura[] = {json.dumps(out, ensure_ascii=False, indent=1)};\n\n'
      '/** Expresión regular (sin barras, sin distinguir mayúsculas) con los nombres del modelo Z-Anatomy */\n'
      f'export const ZA_EXTRA: Record<string, string> = {json.dumps(za, ensure_ascii=False, indent=1)};\n')
open('src/data/anatomiaAmpliada.ts', 'w', encoding='utf-8').write(ts)
