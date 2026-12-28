"""Read the 14 left-side adult teeth out of the Z-Anatomy skeleton and measure them.

    blender -b --factory-startup -P scripts/geo/teeth/extract.py -- <SkeletalSystem100.fbx> <out.json>

The source FBX is only read. The output (raw vertices, metres, source frame Z up / front -Y / left +X)
stays in the git-ignored refs/ folder; build.ts turns it into public/models/teeth.glb.
"""
import json
import sys

import bpy

source, out = sys.argv[sys.argv.index('--') + 1:][:2]
for ob in list(bpy.data.objects):
    bpy.data.objects.remove(ob, do_unlink=True)
bpy.ops.import_scene.fbx(filepath=source)

NAMES = {
    'central': 'medial incisor', 'lateral': 'lateral incisor', 'canine': 'canine',
    'premolar-1': 'first premolar', 'premolar-2': 'second premolar',
    'molar-1': 'first molar tooth', 'molar-2': 'second molar tooth',
}
teeth = {}
for jaw in ('upper', 'lower'):
    for key, name in NAMES.items():
        ob = bpy.data.objects[f'{jaw.capitalize()} {name}.l']
        ob.data.calc_loop_triangles()
        index, points, remap = {}, [], []
        for v in ob.data.vertices:
            p = ob.matrix_world @ v.co
            k = tuple(round(c, 7) for c in p)
            if k not in index:
                index[k] = len(points)
                points.append([round(c, 6) for c in p])
            remap.append(index[k])
        flip = ob.matrix_world.determinant() < 0
        faces = [[remap[i] for i in (reversed(t.vertices) if flip else t.vertices)] for t in ob.data.loop_triangles]
        faces = [f for f in faces if len(set(f)) == 3]
        teeth[f'{jaw}-{key}'] = {'source': ob.name, 'points': points, 'faces': faces}
        box = [(min(p[i] for p in points), max(p[i] for p in points)) for i in range(3)]
        print(ob.name, len(points), len(faces), [f'{(b - a) * 1000:.1f}' for a, b in box], 'at', [round((a + b) * 500, 1) for a, b in box])
json.dump({'frame': 'metres, Z up, front -Y, left +X', 'teeth': teeth}, open(out, 'w'))
