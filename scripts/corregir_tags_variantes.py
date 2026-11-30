"""Corrige variantes cuyo texto describe apoyo de peso sobre las rodillas pero no llevaban el tag
rodillas_apoyo (excluido en prótesis de rodilla, precaución en femoropatelar y menisco).
Uso: python3 scripts/corregir_tags_variantes.py src/data/pilatesbio-data.json"""
import json, sys
RUTA = sys.argv[1]
d = json.load(open(RUTA, encoding='utf-8'))
ANADIR = {('ref_long_stretch', 'long_stretch_rodillas'): ['rodillas_apoyo'], ('mat_side_bend', 'side_bend_rodillas'): ['rodillas_apoyo']}
n = 0
for e in d['ejercicios']:
    for v in e.get('variantes') or []:
        for t in ANADIR.get((e['id'], v['id']), []):
            if t not in v.setdefault('anade_tags', []):
                v['anade_tags'].append(t); n += 1
d['version'] = '1.5.1'
json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('tags añadidos:', n)
