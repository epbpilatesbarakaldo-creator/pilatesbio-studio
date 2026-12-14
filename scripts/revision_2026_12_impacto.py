"""Revisión mensual del 14/12/2026 (aprobada por Andoni el 14/12/2026). Re-ejecutable.

Impacto progresivo en osteoporosis sin fracturas vertebrales (guía DVO 2026, LIFTMOR): la precaución
del tag impacto pasa a ser una escalera concreta para el jumpboard. Los casos resueltos de osteoporosis
y menopausia incorporan los saltos en la fase 3 (src/data/casosResueltos.ts).
"""
import json, sys

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
P = {p['id']: p for p in d['patologias']}

TXT = ('Solo sin fracturas vertebrales previas. Escalera de impacto: talones con caída suave de pie → saltos de tobillo en el jumpboard '
       '→ saltos en paralelo → saltos a una pierna; muelle ligero, aterrizaje suave y sin dolor, en series cortas con descanso')
for pr in P['osteoporosis']['precaucion']:
    if pr['tags'] == ['impacto']: pr['modificacion'] = TXT

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('revisión 14/12/2026 · impacto progresivo en osteoporosis: OK')
