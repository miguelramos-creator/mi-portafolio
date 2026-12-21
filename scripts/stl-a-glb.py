# Uso: blender --background --python scripts/stl-a-glb.py -- entrada.stl salida.glb
# Convierte un STL (mm) a GLB (m): une vertices, centra, apoya en Z=0, material neutro. Requiere Blender 5.x.
import sys, math
import bpy
from mathutils import Vector

stl, out = sys.argv[sys.argv.index('--') + 1:][:2]

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.wm.stl_import(filepath=stl)
obj = bpy.context.selected_objects[0]
bpy.context.view_layer.objects.active = obj

me = obj.data
print('VERTS', len(me.vertices), 'FACES', len(me.polygons))
dims = obj.dimensions
print('DIMS_RAW', tuple(round(d, 4) for d in dims))

# STL de CAD: milimetros -> metros
obj.scale = (0.001, 0.001, 0.001)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

# Unir vertices duplicados (STL repite vertices por cara)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.remove_doubles(threshold=1e-7)
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')

# Centrar en X/Y y apoyar sobre Z=0
bb = [obj.matrix_world @ Vector(c) for c in obj.bound_box]
cx = (min(v.x for v in bb) + max(v.x for v in bb)) / 2
cy = (min(v.y for v in bb) + max(v.y for v in bb)) / 2
zmin = min(v.z for v in bb)
obj.location = (-cx, -cy, -zmin)
bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)

# Bordes duros, caras suaves (angulo 30)
bpy.ops.object.shade_auto_smooth(angle=math.radians(30))

mat = bpy.data.materials.new('PDMS')
mat.use_nodes = True
bsdf = mat.node_tree.nodes['Principled BSDF']
bsdf.inputs['Base Color'].default_value = (0.72, 0.84, 0.92, 1.0)
bsdf.inputs['Roughness'].default_value = 0.35
bsdf.inputs['Metallic'].default_value = 0.0
obj.data.materials.clear()
obj.data.materials.append(mat)

print('DIMS_M', tuple(round(d, 5) for d in obj.dimensions))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', use_selection=True, export_apply=True)
print('EXPORTED', out)
