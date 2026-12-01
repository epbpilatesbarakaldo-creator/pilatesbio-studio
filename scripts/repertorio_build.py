"""Repertorio ampliado (hacia ~500 ejercicios): lee scripts/repertorio/*.txt, valida y añade al catálogo.

Una línea por ejercicio, campos separados por ' | ':
 id | nombre | equipo | nivel | bloque | posicion | dosis | muelles | respiracion | enfoque | tags | movimientos | fisica | claves | errores | variantes | biomecanica | fuente
 · muelles: '2 rojo + 1 azul' o '-'          · respiracion: 'e:acción; i:acción'
 · enfoque: separado por ','                  · tags y movimientos: separados por espacios
 · claves, errores: separados por ';'         · variantes: 'id: descripción [-tag +tag]' separadas por ';;', o '-'
 · biomecanica: 'rod=90' (flexión de rodilla en carga), 'rodi=90' (inicial), 'hom=90' (hombro) o '-'
 · fuente: C clásico · K contemporáneo · R readaptación · A accesorios · F manual FEDA con material
Reejecutable: borra los ejercicios con origen 'repertorio' y los vuelve a crear. Nunca pisa un ejercicio original.
Uso: python3 scripts/repertorio_build.py src/data/pilatesbio-data.json
"""
import glob, json, os, re, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
FUENTE = {'C': 'Repertorio clásico (J. H. Pilates)', 'K': 'Repertorio contemporáneo', 'R': 'Fundamentos de readaptación', 'A': 'Pilates con accesorios',
          'F': 'Manual de Pilates suelo con material (FEDA, 2008)',
          'W': 'Foam Roller Workbook (Karl Knopf)'}
TAGS = set(d['vocabulario_tags'])
COLORES = {c['id'] for c in d['muelles']['colores']}
base = [e for e in d['ejercicios'] if e.get('origen') != 'repertorio']
MOVS = {m for e in base for m in e['movimientos']} | {'flex_codo', 'add_hombro_h', 'rot_int_hombro'}
FISICAS = {e['fisica'] for e in base}
POS = {e['posicion'] for e in base}
EQUIPOS = {'mat', 'reformer', 'cadillac', 'silla', 'barrel'}
BLOQUES = {'calentamiento', 'core', 'fuerza', 'integracion'}
ids_base = {e['id'] for e in base}

BIO = {'rod': 'flexion_rodilla_deg', 'rodi': 'flexion_rodilla_inicial_deg', 'hom': 'angulo_hombro_deg', 'cad': 'angulo_cadera_deg'}
errores, nuevos = [], []
def fallo(linea, msg): errores.append(f'{linea}: {msg}')

for ruta in sorted(glob.glob(os.path.join(os.path.dirname(__file__), 'repertorio', '*.txt'))):
    for k, raw in enumerate(open(ruta, encoding='utf-8'), 1):
        if not raw.strip() or raw.startswith('#'): continue
        lugar = f'{os.path.basename(ruta)}:{k}'
        c = [x.strip() for x in raw.rstrip('\n').split(' | ')]
        if len(c) != 18: fallo(lugar, f'{len(c)} campos (deben ser 18)'); continue
        (id_, nombre, eq, nivel, bloque, pos, dosis, mu, resp, enf, tags, movs, fis, claves, errs, vars_, bio, fu) = c
        lugar += f' {id_}'
        if id_ in ids_base: fallo(lugar, 'ya existe en el catálogo original'); continue
        if any(e['id'] == id_ for e in nuevos): fallo(lugar, 'id repetido'); continue
        if eq not in EQUIPOS: fallo(lugar, f'equipo {eq}')
        if bloque not in BLOQUES: fallo(lugar, f'bloque {bloque}')
        if pos not in POS: fallo(lugar, f'posición {pos}')
        if fis not in FISICAS: fallo(lugar, f'física {fis}')
        tl = tags.split()
        for t in tl:
            if t not in TAGS: fallo(lugar, f'tag desconocido {t}')
        ml = movs.split()
        for m in ml:
            if m not in MOVS: fallo(lugar, f'movimiento desconocido {m}')
        e = {'id': id_, 'nombre': nombre, 'equipo': eq, 'nivel': int(nivel), 'bloque': bloque, 'posicion': pos, 'dosis': dosis}
        if mu != '-':
            e['muelles'] = []
            for p in mu.split('+'):
                n, col = p.split()
                if col not in COLORES: fallo(lugar, f'color {col}')
                e['muelles'].append({'color': col, 'n': int(n)})
        e['respiracion'] = []
        for p in resp.split(';'):
            f, a = p.split(':', 1)
            e['respiracion'].append({'fase': {'i': 'inhala', 'e': 'exhala'}[f.strip()], 'accion': a.strip()})
        e['enfoque'] = [x.strip() for x in enf.split(',') if x.strip()]
        e['tags'] = tl
        b = {'simulador': None}
        if bio != '-':
            for p in bio.split():
                k2, v = p.split('=')
                if k2 == 'sim': b['simulador'] = v
                elif k2 == 'pie': b['pie'] = v
                else: b[BIO[k2]] = int(v)
        e['biomecanica'] = b
        e['variantes'] = []
        if vars_ != '-':
            for p in vars_.split(';;'):
                m = re.match(r'\s*([a-z0-9_]+):\s*(.+?)\s*(\[(.*)\])?\s*$', p)
                if not m: fallo(lugar, f'variante mal escrita: {p}'); continue
                v = {'id': m.group(1), 'descripcion': m.group(2), 'elimina_tags': []}
                for t in (m.group(4) or '').split():
                    if '=' in t:
                        k2, val = t.split('='); v.setdefault('parametros', {})[BIO[k2]] = int(val); continue
                    if t[1:] not in TAGS: fallo(lugar, f'tag de variante {t}')
                    if t[0] == '-':
                        if t[1:] not in tl: fallo(lugar, f'la variante quita {t[1:]} que el ejercicio no tiene')
                        v['elimina_tags'].append(t[1:])
                    else: v.setdefault('anade_tags', []).append(t[1:])
                e['variantes'].append(v)
        e['claves'] = [x.strip() for x in claves.split(';') if x.strip()]
        e['errores'] = [x.strip() for x in errs.split(';') if x.strip()]
        if not e['claves'] or not e['errores']: fallo(lugar, 'faltan claves o errores')
        e['fuente'] = FUENTE[fu]
        e['movimientos'] = ml
        e['fisica'] = fis
        e['sustitutos'] = []
        e['origen'] = 'repertorio'
        if eq != 'mat' and 'muelles' not in e and fis not in ('gravedad', 'barril', 'caja'): fallo(lugar, 'aparato sin muelles')
        nuevos.append(e)

if errores:
    print('\n'.join(errores)); print(f'{len(errores)} errores: no se escribe nada'); sys.exit(1)
d['ejercicios'] = base + nuevos
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
por = {}
for e in d['ejercicios']: por[e['equipo']] = por.get(e['equipo'], 0) + 1
print('repertorio:', len(nuevos), '· total:', len(d['ejercicios']), '·', por)
