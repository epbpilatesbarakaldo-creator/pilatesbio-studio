"""Convierte scripts/ensenar/*.txt en src/data/ensenar.json (cómo enseñar cada ejercicio)."""
import glob, json
datos = json.load(open('src/data/pilatesbio-data.json', encoding='utf-8'))
ids = {e['id'] for e in datos['ejercicios']}
out = {}
for f in sorted(glob.glob('scripts/ensenar/*.txt')):
    for n, l in enumerate(open(f, encoding='utf-8'), 1):
        l = l.strip()
        if not l or l.startswith('#'): continue
        p = [x.strip() for x in l.split('|')]
        assert len(p) == 5, (f, n, len(p), l[:60])
        id_, pasos, cue, errs, senal = p
        assert id_ in ids, (f, n, id_)
        assert id_ not in out or 'ampliado' in f, ('duplicado', id_)
        errores = []
        for par in errs.split(';;'):
            e, c = par.split('>>')
            errores.append({'error': e.strip(), 'corregir': c.strip()})
        out[id_] = {'pasos': [s.strip() for s in pasos.split(';') if s.strip()], 'cue': cue, 'errores': errores, 'senal': senal}
falta = sorted(ids - set(out))
print('con contenido:', len(out), '· faltan:', falta)
json.dump(out, open('src/data/ensenar.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
