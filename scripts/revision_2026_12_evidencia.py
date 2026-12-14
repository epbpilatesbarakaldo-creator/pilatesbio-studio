"""Revisión mensual del 14/12/2026 (aprobada por Andoni el 14/12/2026). Re-ejecutable.

Textos de progresión según la evidencia de 2026 (referencias en src/data/evidencia.ts):
- Osteoporosis: guía DVO 2026 (Kemmler et al.): fuerza progresiva hasta cargas altas, equilibrio con
  perturbaciones, impacto progresivo y al menos 2 sesiones por semana.
- Posparto: metaanálisis de Hernia 2026: el ejercicio estructurado reduce la diástasis, más si empieza pronto.
- Tendinopatías: metaanálisis 2026 del tendón rotuliano: ninguna estrategia de carga es superior; lo
  central es la carga progresiva y monitorizada (los isométricos no son un paso obligatorio).
"""
import json, sys

RUTA = sys.argv[1] if len(sys.argv) > 1 else 'src/data/pilatesbio-data.json'
d = json.load(open(RUTA, encoding='utf-8'))
P = {p['id']: p for p in d['patologias']}

P['osteoporosis']['progresion'] = ('Extensión y postura → fuerza progresiva (empezar con cargas moderadas y subir hasta cargas altas si se tolera) '
                                   '→ equilibrio con perturbaciones → impacto progresivo (solo sin fracturas vertebrales); fuerza al menos 2 días por semana')
P['posparto']['progresion'] = ('Respiración y suelo pélvico → transverso → carga progresiva; el ejercicio estructurado reduce la diástasis, '
                               'más si empieza dentro de los 3 primeros meses, respetando las 6–8 semanas iniciales (aunque no siempre mejora más la función)')
P['tendinopatias']['progresion'] = ('Carga progresiva según los síntomas (isométricos solo si alivian) → isotónicos lentos y pesados '
                                    '→ almacenamiento de energía; ninguna estrategia de carga es superior, lo que importa es progresar y monitorizar')

json.dump(d, open(RUTA, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('revisión 14/12/2026 · textos de evidencia 2026: OK')
