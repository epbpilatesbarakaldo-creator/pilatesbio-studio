"""Recalcula los sustitutos respetando el patrón de columna.

Regla clínica (corrección pedida tras la revisión de una instructora, 29/11/2026):
un sustituto nunca cambia la dirección del movimiento espinal. Una extensión se
sustituye por otra extensión más sencilla o, si no la hay, por un ejercicio en neutro;
nunca por una flexión (p. ej. Swan → Elephant era incorrecto). Igual a la inversa.
"""
import json, sys

RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
ex = d['ejercicios']
E = {e['id']: e for e in ex}

RIESGO = {'flexion_espinal_cargada', 'flexion_rotacion', 'inversion', 'rodar_columna', 'apoyo_manos_carga_alta', 'presion_intraabdominal_alta',
          'flexion_rodilla_profunda_carga', 'monopodal_carga', 'overhead', 'prono', 'cabeza_elevada', 'palanca_larga_piernas', 'extension_espinal', 'rodillas_apoyo'}


def patron(e):
    t = set(e['tags'])
    ext = 'extension_espinal' in t
    flx = bool(t & {'flexion_espinal', 'flexion_espinal_cargada', 'rodar_columna', 'flexion_rotacion'})
    if ext and flx: return 'movilidad'
    if ext: return 'extension'
    if flx: return 'flexion'
    if 'rotacion_espinal' in t: return 'rotacion'
    if 'inclinacion_lateral' in t: return 'lateral'
    return 'neutro'


def compatible(a, b):
    pa, pb = patron(a), patron(b)
    if pa == pb: return 2           # mismo patrón: lo ideal
    if pb == 'neutro': return 1     # neutro: alternativa segura de respaldo
    if pa == 'neutro': return 0     # un ejercicio en neutro no se sustituye por uno que mueve la columna
    if {pa, pb} & {'extension', 'flexion', 'movilidad'}: return 0  # nunca cambiar la dirección sagital
    return 1 if pb in ('rotacion', 'lateral') and pa in ('rotacion', 'lateral') else 0


def sim(a, b):
    s = 2.0 * (a['bloque'] == b['bloque']) + 1.0 * (a['equipo'] == b['equipo']) + 0.5 * (a['posicion'] == b['posicion'])
    s += 1.2 * len({x.lower() for x in a['enfoque']} & {x.lower() for x in b['enfoque']})
    s += 0.6 * len(set(a['tags']) & set(b['tags']) - RIESGO)
    s += 0.8 * len(set(a['movimientos']) & set(b['movimientos']))
    return s


cambios = 0
for a in ex:
    ra = set(a['tags']) & RIESGO
    def valido(b):
        if b is a or b['nivel'] > a['nivel'] or not compatible(a, b): return False
        rb = set(b['tags']) & RIESGO
        return len(rb) < len(ra) or (not ra and not rb)
    previos = [s for s in a.get('sustitutos', []) if s in E and valido(E[s])]
    # Orden: primero el mismo patrón de columna; dentro de él, los ya curados y luego los más parecidos
    cands = sorted((b for b in ex if valido(b)),
                   key=lambda b: (compatible(a, b), b['id'] in previos, sim(a, b)), reverse=True)
    nuevo = [b['id'] for b in cands][:3]
    if nuevo != a.get('sustitutos'):
        cambios += 1
        print(f"{a['id']:28} {patron(a):10} {a.get('sustitutos')} -> {nuevo}")
    a['sustitutos'] = nuevo

d['version'] = '1.4.1'
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('cambiados:', cambios, '· sin sustitutos:', [e['id'] for e in ex if not e['sustitutos']])
