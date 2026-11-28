import bpy, collections, json
bpy.ops.wm.open_mainfile(filepath='/tmp/za/blend/Z-Anatomy/Startup.blend')
SKIP = ('bursa', 'sheath', 'retinacul', 'tooth', 'incisor', 'canine', 'molar', 'premolar', 'malleus', 'incus', 'stapes', 'concha', 'sinus of', 'lacrimal', 'hyoid', 'tarsus', 'trochlea of superior', 'tendinous ring', 'cartilage')
keep = []
mods = collections.Counter()
for cname, cap in [('1: Skeletal system', 'osea'), ('4: Muscular system', 'musculo')]:
    for o in bpy.data.collections[cname].all_objects:
        n = o.name.lower()
        if o.type != 'MESH' or n.endswith(('.j', '.g', '.t', '.s', '.i')) or any(k in n for k in SKIP): continue
        if len(o.data.polygons) == 0 and not o.modifiers: continue
        if 'thoracolumbar' not in n and any(k in n for k in ('fascia', 'septum', 'ligament', 'aponeuros', 'arch of', 'tendon', 'eye', 'ocul', 'palpebr', 'auricul', 'tongue', 'larynx', 'pharyn', 'tensor tympani', 'stapedius')): continue
        for m in o.modifiers: mods[m.type] += 1
        o['capa'] = cap
        keep.append(o)
print('kept', len(keep), dict(mods))
bpy.ops.object.select_all(action='DESELECT')
for o in keep:
    o.hide_set(False); o.hide_viewport = False; o.hide_render = False
    o.select_set(True)
bpy.context.view_layer.objects.active = keep[0]
bpy.ops.export_scene.gltf(filepath='/tmp/za/anatomia_raw.glb', use_selection=True, export_apply=True, export_materials='NONE',
                          export_extras=True, export_yup=True, export_animations=False, export_skins=False, export_morph=False)
json.dump([o.name for o in keep], open('/tmp/za/nombres.json', 'w'))
