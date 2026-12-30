# Render ilustrativo del tren de engranes (portada del proyecto "gear-train").
# Uso: blender --background --python scripts/render-gear-train.py -- salida.png [muestras] [azimut]
# La portada se guardó como JPG (sharp, calidad 90, sin metadatos) en contexto/fotos y src/assets/fotos.
# Unidades: pulgadas. Ejes paralelos a X, en el plano vertical XZ (a abajo, c arriba).
import math
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SALIDA = args[0] if args else '//gear-train.png'
MUESTRAS = int(args[1]) if len(args) > 1 else 192

PD = 10.0                     # paso diametral
PHI = math.radians(20)        # ángulo de presión
CARA = 1.3
JUEGO = 0.006                 # holgura entre flancos (evita traslapes)
L = 10.0                      # separación entre rodamientos
Z = {'a': 0.0, 'b': 11.7, 'c': 22.7}
MM = 1 / 25.4


def inv(a):
    return math.tan(a) - a


def perfil(n, fase):
    """Contorno cerrado (radio, ángulo) de un engrane recto envolvente."""
    r = n / (2 * PD)
    rb = r * math.cos(PHI)
    ra = r + 1 / PD
    rf = r - 1.25 / PD
    medio = math.pi / (2 * n) - JUEGO / (2 * r)     # medio espesor angular en el primitivo

    def mitad(rho):
        return medio + inv(PHI) - inv(math.acos(min(1.0, rb / rho)))

    r0 = max(rf, rb)
    radios = [r0 + (ra - r0) * i / 6 for i in range(7)]
    paso = 2 * math.pi / n
    pts = []
    for k in range(n):
        c = fase + k * paso
        flanco = [(rho, -mitad(rho)) for rho in radios]
        if rf < rb:
            flanco.insert(0, (rf, -mitad(rb)))
        punta = [(ra, -mitad(ra) / 3), (ra, mitad(ra) / 3)]
        otro = [(rho, -t) for rho, t in reversed(flanco)]
        fin = otro[-1][1]
        raiz = [(rf, fin + (paso - 2 * fin) * f) for f in (0.3, 0.7)]
        pts += [(rho, c + t) for rho, t in flanco + punta + otro + raiz]
    return pts


def material(nombre, color, rugosidad, metal=1.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rugosidad
    return m


def objeto(nombre, verts, caras, mat):
    me = bpy.data.meshes.new(nombre)
    me.from_pydata(verts, [], caras)
    me.validate()
    me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    me.set_sharp_from_angle(angle=math.radians(32))
    ob = bpy.data.objects.new(nombre, me)
    bpy.context.collection.objects.link(ob)
    return ob


def anillos(nombre, lista, centro, mat):
    """Une anillos consecutivos (y el último con el primero). Cada anillo: [(x, radio, ángulo)]."""
    n = len(lista[0])
    cx, cz = centro
    verts = [(cx + x, rho * math.cos(a), cz + rho * math.sin(a)) for anillo in lista for x, rho, a in anillo]
    caras = []
    for i in range(len(lista)):
        j = (i + 1) % len(lista)
        for k in range(n):
            q = (k + 1) % n
            caras.append((i * n + k, i * n + q, j * n + q, j * n + k))
    return objeto(nombre, verts, caras, mat)


def torneado(nombre, seccion, centro, mat, n=128):
    """Sólido de revolución sobre X a partir de una sección cerrada [(x, radio)]."""
    angs = [2 * math.pi * k / n for k in range(n)]
    return anillos(nombre, [[(x, r, a) for a in angs] for x, r in seccion], centro, mat)


def engrane(nombre, n, x, z, barreno, fase, mat):
    pts = perfil(n, fase)
    rf = n / (2 * PD) - 1.25 / PD
    h = CARA / 2
    ch = 0.05
    hub = barreno + 0.75
    llanta = rf - 0.45

    def circulo(dx, rho):
        return [(dx, rho, a) for _, a in pts]

    lista = [
        [(h, rho, a) for rho, a in pts],
        circulo(h, llanta),
        circulo(h - 0.14, llanta - 0.1),
        circulo(h - 0.14, hub + 0.1),
        circulo(h, hub),
        circulo(h, barreno + ch),
        circulo(h - ch, barreno),
        circulo(-h + ch, barreno),
        circulo(-h, barreno + ch),
        circulo(-h, hub),
        circulo(-h + 0.14, hub + 0.1),
        circulo(-h + 0.14, llanta - 0.1),
        circulo(-h, llanta),
        [(-h, rho, a) for rho, a in pts],
    ]
    anillos(nombre, lista, (x, z), mat)
    return [(rho * math.cos(a), z + rho * math.sin(a)) for rho, a in pts]


def dentro(p, poli):
    x, y = p
    res = False
    for i in range(len(poli)):
        x1, y1 = poli[i]
        x2, y2 = poli[i - 1]
        if (y1 > y) != (y2 > y) and x < x1 + (y - y1) * (x2 - x1) / (y2 - y1):
            res = not res
    return res


def verificar(nombre, p1, p2, z_contacto):
    """Falla si algún vértice de un engrane queda dentro del otro en la zona de engrane."""
    cerca1 = [p for p in p1 if abs(p[0]) < 1.5 and abs(p[1] - z_contacto) < 0.6]
    cerca2 = [p for p in p2 if abs(p[0]) < 1.5 and abs(p[1] - z_contacto) < 0.6]
    malos = sum(dentro(p, p2) for p in cerca1) + sum(dentro(p, p1) for p in cerca2)
    hueco = min(math.dist(a, b) for a in cerca1 for b in cerca2)
    print(f'ENGRANE {nombre}: vértices traslapados={malos}, distancia mínima={hueco:.4f} in')
    if malos:
        raise SystemExit('Los engranes se traslapan')


def rodamiento(nombre, x, z, d, D, B, acero, pulido, oscuro):
    ri, ro, w = d / 2, D / 2, B / 2
    e = (ro - ri) * 0.27
    c = 0.05
    torneado(nombre + '-ext', [(-w + c, ro), (w - c, ro), (w, ro - c), (w, ro - e), (-w, ro - e), (-w, ro - c)], (x, z), acero)
    torneado(nombre + '-int', [(-w, ri + c), (-w + c, ri), (w - c, ri), (w, ri + c), (w, ri + e), (-w, ri + e)], (x, z), acero)
    rm = (ri + ro) / 2
    rbola = min((ro - ri - 2 * e) * 0.66, B * 0.43)
    nb = max(8, int(2 * math.pi * rm / (rbola * 2.35)))
    # Jaula
    torneado(nombre + '-jaula', [(-0.07, rm - 0.09), (0.07, rm - 0.09), (0.07, rm + 0.09), (-0.07, rm + 0.09)], (x, z), oscuro)
    for i in range(nb):
        a = 2 * math.pi * i / nb
        bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=rbola,
                                             location=(x, rm * math.cos(a), z + rm * math.sin(a)))
        bola = bpy.context.object
        bola.data.materials.append(pulido)
        bpy.ops.object.shade_smooth()


def flecha(z, d, mat, x0=-1.25, x1=L + 1.25):
    r = d / 2
    c = 0.09
    torneado('flecha', [(x0, 0.001), (x0, r - c), (x0 + c, r), (x1 - c, r), (x1, r - c), (x1, 0.001)], (0, z), mat)


bpy.ops.wm.read_factory_settings(use_empty=True)
escena = bpy.context.scene

acero = material('inoxidable', (0.56, 0.57, 0.58), 0.30)
oscuro_acero = material('acero-1045', (0.30, 0.31, 0.33), 0.34)
aro = material('pista', (0.42, 0.43, 0.45), 0.22)
pulido = material('bola', (0.72, 0.73, 0.75), 0.1)
jaula = material('jaula', (0.22, 0.17, 0.09), 0.45)

# Ejes: a (ilustrativo, 40 mm), b 40 mm, c 35 mm
for eje, dmm in (('a', 40), ('b', 40), ('c', 35)):
    flecha(Z[eje], dmm * MM, oscuro_acero)

# Rodamientos: A, B ilustrativos; C, D = 208; E = 207; F = L07
for nombre, x, eje, d, D, B in (
    ('A', 0, 'a', 40, 80, 18), ('B', L, 'a', 40, 80, 18),
    ('C', 0, 'b', 40, 80, 18), ('D', L, 'b', 40, 80, 18),
    ('E', 0, 'c', 35, 72, 17), ('F', L, 'c', 35, 62, 14),
):
    rodamiento(nombre, x, Z[eje], d * MM, D * MM, B * MM, aro, pulido, jaula)

# Fases: el motriz tiene un diente centrado en +90°; el conducido, un hueco en -90°.
arriba, abajo = math.pi / 2, 3 * math.pi / 2
B_ = engrane('B', 84, 7.9, Z['a'], 20 * MM, arriba, acero)
D_ = engrane('D', 150, 7.9, Z['b'], 20 * MM, abajo + math.pi / 150, acero)
C_ = engrane('C', 70, 2.1, Z['b'], 20 * MM, arriba, acero)
E_ = engrane('E', 150, 2.1, Z['c'], 17.5 * MM, abajo + math.pi / 150, acero)
verificar('B-D', B_, D_, 4.2)
verificar('C-E', C_, E_, Z['b'] + 3.5)

# Fondo #121212 para la cámara; para reflejos, un cielo de estudio suave.
mundo = bpy.data.worlds.new('mundo')
escena.world = mundo
mundo.use_nodes = True
nt = mundo.node_tree
nt.nodes.clear()


def lin(v):
    return ((v / 255 + 0.055) / 1.055) ** 2.4


fondo = nt.nodes.new('ShaderNodeBackground')
fondo.inputs['Color'].default_value = (lin(0x12), lin(0x12), lin(0x12), 1)
coord = nt.nodes.new('ShaderNodeTexCoord')
sep = nt.nodes.new('ShaderNodeSeparateXYZ')
mapa = nt.nodes.new('ShaderNodeMapRange')
mapa.inputs['From Min'].default_value = -1
mapa.inputs['From Max'].default_value = 1
rampa = nt.nodes.new('ShaderNodeValToRGB')
els = rampa.color_ramp.elements
els[0].position, els[0].color = 0.2, (0.02, 0.02, 0.022, 1)
els[1].position, els[1].color = 0.9, (0.75, 0.77, 0.8, 1)
medio = rampa.color_ramp.elements.new(0.52)
medio.color = (0.16, 0.16, 0.17, 1)
reflejo = nt.nodes.new('ShaderNodeBackground')
luz_camino = nt.nodes.new('ShaderNodeLightPath')
mezcla = nt.nodes.new('ShaderNodeMixShader')
salida = nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(coord.outputs['Generated'], sep.inputs[0])
nt.links.new(sep.outputs['Z'], mapa.inputs['Value'])
nt.links.new(mapa.outputs['Result'], rampa.inputs['Fac'])
nt.links.new(rampa.outputs['Color'], reflejo.inputs['Color'])
nt.links.new(luz_camino.outputs['Is Camera Ray'], mezcla.inputs['Fac'])
nt.links.new(reflejo.outputs[0], mezcla.inputs[1])
nt.links.new(fondo.outputs[0], mezcla.inputs[2])
nt.links.new(mezcla.outputs[0], salida.inputs['Surface'])

# Cámara en tres cuartos, con teleobjetivo; encuadre ajustado a la geometría.
AZ, EL = math.radians(float(args[2]) if len(args) > 2 else -54), math.radians(12)
hacia = Vector((math.sin(AZ) * math.cos(EL), -math.cos(AZ) * math.cos(EL), math.sin(EL)))
cam_data = bpy.data.cameras.new('cam')
cam_data.lens = 120
cam_data.sensor_width = 36
cam = bpy.data.objects.new('cam', cam_data)
escena.collection.objects.link(cam)
escena.camera = cam
rot = (-hacia).to_track_quat('-Z', 'Y')
cam.rotation_euler = rot.to_euler()
der = rot @ Vector((1, 0, 0))
sube = rot @ Vector((0, 1, 0))

bpy.context.view_layer.update()
puntos = [o.matrix_world @ Vector(c) for o in escena.collection.all_objects if o.type == 'MESH'
          for c in (v.co for v in o.data.vertices)]
TX = 36 / 2 / 120             # semitangente horizontal
TY = TX * 1200 / 1600
ocupa_x, ocupa_y = 0.82, 0.69  # deja margen dentro del recorte 16:9 de la página

# Centra y aleja hasta que todo quepa.
centro = sum(puntos, Vector()) / len(puntos)
dist = 100.0
for _ in range(12):
    ojo = centro + hacia * dist
    px = [(p - ojo).dot(der) / (p - ojo).dot(-hacia) for p in puntos]
    py = [(p - ojo).dot(sube) / (p - ojo).dot(-hacia) for p in puntos]
    centro += der * ((max(px) + min(px)) / 2 * dist) + sube * ((max(py) + min(py)) / 2 * dist)
    dist *= max((max(px) - min(px)) / (2 * TX * ocupa_x), (max(py) - min(py)) / (2 * TY * ocupa_y))
cam.location = centro + hacia * dist


def area(nombre, pos, potencia, tam, color=(1, 1, 1)):
    l = bpy.data.lights.new(nombre, 'AREA')
    l.energy, l.size, l.color = potencia, tam, color
    o = bpy.data.objects.new(nombre, l)
    escena.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (centro - Vector(pos)).to_track_quat('-Z', 'Y').to_euler()


area('principal', (38, -30, 45), 22000, 18)
area('relleno', (-44, -30, 30), 26000, 26, (0.85, 0.9, 1.0))
area('contra', (-22, 30, 34), 10000, 10, (1.0, 0.55, 0.72))   # acento rosa del sitio
area('lateral', (42, 6, 4), 6000, 8)

escena.render.engine = 'CYCLES'
escena.cycles.samples = MUESTRAS
escena.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for tipo in ('OPTIX', 'CUDA', 'HIP', 'ONEAPI'):
        try:
            prefs.compute_device_type = tipo
        except TypeError:
            continue
        prefs.get_devices()
        gpus = [d for d in prefs.devices if d.type == tipo]
        if gpus:
            for d in prefs.devices:
                d.use = d.type == tipo
            escena.cycles.device = 'GPU'
            break
except Exception as error:
    print('Sin GPU:', error)

escena.view_settings.view_transform = 'Standard'
escena.render.resolution_x = 1600
escena.render.resolution_y = 1200
escena.render.image_settings.file_format = 'PNG'
escena.render.image_settings.color_mode = 'RGB'
escena.render.filepath = SALIDA
bpy.ops.render.render(write_still=True)
print('OK', SALIDA)
