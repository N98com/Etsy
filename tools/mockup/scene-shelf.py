# Original N°98 Maps interior scene, built from scratch in Blender (bpy): a dark oak shelf in a warm greige
# niche, a ceramic vase with dried grass, two candles in smoky glass and a black frame with our Amsterdam print.
import bpy, math, sys, random
from mathutils import Vector

POSTER = sys.argv[sys.argv.index('--poster') + 1] if '--poster' in sys.argv else '/tmp/shelf/shelf-ams-parchment.jpg'
OUT = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else '/home/claude/scene/out.png'
RES = float(sys.argv[sys.argv.index('--res') + 1]) if '--res' in sys.argv else 1.0
WINE = '--wine' in sys.argv
HERO = '--hero' in sys.argv   # wide 2:1 homepage hero: longer wall and shelf, group on the right, room for copy on the left
SETTING = sys.argv[sys.argv.index('--setting') + 1] if '--setting' in sys.argv else 'greige'
# room settings: wall, shelf wood (two grain tones), frame colour/metal, props
SETTINGS = {
  'greige':   dict(wall=(0.62, 0.55, 0.48), wood=((0.03, 0.022, 0.018), (0.07, 0.052, 0.04)), frame=((0.015, 0.014, 0.013), 0.0, 0.35), props='vase', vase=(0.09, 0.07, 0.05), spot=16),
  'sage':     dict(wall=(0.36, 0.42, 0.33), wood=((0.33, 0.22, 0.13), (0.48, 0.34, 0.21)), frame=((0.42, 0.29, 0.17), 0.0, 0.5), props='books', bowl=((0.85, 0.83, 0.78), 0.0), vase=(0.84, 0.82, 0.77), spot=18),
  'plaster':  dict(wall=(0.78, 0.71, 0.62), wood=((0.62, 0.55, 0.46), (0.74, 0.66, 0.56)), frame=((0.86, 0.85, 0.82), 0.0, 0.4), props='vase', vase=(0.82, 0.79, 0.73), spot=14),
  'walnut':   dict(wall=(0.70, 0.62, 0.52), wood=((0.09, 0.05, 0.032), (0.17, 0.10, 0.06)), frame=((0.78, 0.6, 0.32), 1.0, 0.28), props='books', bowl=((0.78, 0.6, 0.32), 1.0), spot=16),
  'charcoal': dict(wall=(0.075, 0.075, 0.072), wood=((0.02, 0.018, 0.016), (0.05, 0.045, 0.04)), frame=((0.012, 0.012, 0.012), 0.0, 0.35), props='vase', vase=(0.8, 0.78, 0.74), spot=24),
}
S_ = SETTINGS[SETTING]
SAMPLES = int(sys.argv[sys.argv.index('--samples') + 1]) if '--samples' in sys.argv else 64
random.seed(7)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def mat(name, color, rough=0.6, metal=0.0, **kw):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    for k, v in kw.items():
        b.inputs[k].default_value = v
    return m

def noise_bump(m, scale=40, strength=0.15, detail=8):
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail
    bump = nt.nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = strength
    nt.links.new(n.outputs['Fac'], bump.inputs['Height']); nt.links.new(bump.outputs['Normal'], b.inputs['Normal'])
    return n

def box(name, size, loc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    bev = o.modifiers.new('bevel', 'BEVEL'); bev.width = 0.002; bev.segments = 3
    o.data.materials.append(m); return o

# --- room: back wall, side walls of the niche, ceiling lip
wall_m = mat('wall', S_['wall'], rough=0.92); noise_bump(wall_m, scale=180, strength=0.04)
NICHE = 2.2 if HERO else 0.78
box('back', (6.0 if HERO else 2.4, 0.02, 1.8), (0, 0.31, 0.6), wall_m)
box('left', (0.02, 0.6, 1.8), (-NICHE, 0.05, 0.6), wall_m)
box('right', (0.02, 0.6, 1.8), (NICHE, 0.05, 0.6), wall_m)
# shelf: dark stained oak, with grain
oak = mat('oak', (0.045, 0.034, 0.027), rough=0.45)
nt = oak.node_tree; b = nt.nodes['Principled BSDF']
wave = nt.nodes.new('ShaderNodeTexWave'); wave.inputs['Scale'].default_value = 6; wave.inputs['Distortion'].default_value = 9; wave.inputs['Detail'].default_value = 6
wave.bands_direction = 'X'
ramp = nt.nodes.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].color = (*S_['wood'][0], 1); ramp.color_ramp.elements[1].color = (*S_['wood'][1], 1)
nt.links.new(wave.outputs['Fac'], ramp.inputs['Fac']); nt.links.new(ramp.outputs['Color'], b.inputs['Base Color'])
SHELF = 4.2 if HERO else 1.56
box('shelf', (SHELF, 0.30, 0.045), (0, 0.155, -0.0225), oak)
# a soft lower wall below the shelf
box('below', (SHELF, 0.02, 0.6), (0, 0.31, -0.35), wall_m)

# --- frame leaning against the wall, with the print
W, H, T, B = 0.42, 0.588, 0.018, 0.018          # print 50x70 scaled, frame depth and border
tilt = math.radians(7)
frame_m = mat('frame', S_['frame'][0], rough=S_['frame'][2], metal=S_['frame'][1])
cx = 0.19
foot_y = 0.297 - (H + 2 * B) * math.sin(tilt) - T * math.cos(tilt)   # the top just touches the wall
cy = foot_y + math.sin(tilt) * (H / 2 + B)
cz = math.cos(tilt) * (H / 2 + B)
pivot = bpy.data.objects.new('framepivot', None); sc.collection.objects.link(pivot)
pivot.location = (cx, cy, cz); pivot.rotation_euler = (-tilt, 0, 0)
parts = [((W + 2 * B, T, B), (0, 0, H / 2 + B / 2)), ((W + 2 * B, T, B), (0, 0, -H / 2 - B / 2)),
         ((B, T, H), (-W / 2 - B / 2, 0, 0)), ((B, T, H), (W / 2 + B / 2, 0, 0))]
for i, (s, l) in enumerate(parts):
    o = box(f'frame{i}', s, l, frame_m); o.parent = pivot
# print
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -T / 2 + 0.004, 0), rotation=(math.radians(90), 0, 0))
pr = bpy.context.object; pr.scale = (W, H, 1); bpy.ops.object.transform_apply(scale=True); pr.parent = pivot
pm = bpy.data.materials.new('print'); pm.use_nodes = True
pb = pm.node_tree.nodes['Principled BSDF']; pb.inputs['Roughness'].default_value = 0.85
tex = pm.node_tree.nodes.new('ShaderNodeTexImage'); tex.image = bpy.data.images.load(POSTER)
pm.node_tree.links.new(tex.outputs['Color'], pb.inputs['Base Color']); pr.data.materials.append(pm)
# glass in front of the print: faint reflection
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -T / 2 + 0.0025, 0), rotation=(math.radians(90), 0, 0))
gl = bpy.context.object; gl.scale = (W, H, 1); bpy.ops.object.transform_apply(scale=True); gl.parent = pivot
gm = mat('glass', (1, 1, 1), rough=0.02, **{'Transmission Weight': 1.0, 'IOR': 1.45}); gl.data.materials.append(gm)
gl.visible_shadow = False
bpy.data.objects.remove(gl, do_unlink=True)   # no glass: no glare over the map, the print must read clearly
if '--noframe' in sys.argv:   # empty wall, for before and after images
    for o in list(pivot.children): o.hide_render = True

# --- vase: turned profile, dark bronze ceramic with a speckled glaze
prof = [(0.0, 0.0), (0.055, 0.0), (0.085, 0.03), (0.105, 0.12), (0.108, 0.2), (0.095, 0.28), (0.07, 0.34), (0.045, 0.375), (0.042, 0.395), (0.047, 0.405)]
verts = []; faces = []; N = 64
for i in range(N):
    a = 2 * math.pi * i / N
    for (r, z) in prof:
        verts.append((r * math.cos(a), r * math.sin(a), z))
L = len(prof)
for i in range(N):
    for j in range(L - 1):
        a0, a1 = i * L + j, ((i + 1) % N) * L + j
        faces.append((a0, a1, a1 + 1, a0 + 1))
me = bpy.data.meshes.new('vase'); me.from_pydata(verts, [], faces); me.update()
vase = bpy.data.objects.new('vase', me); sc.collection.objects.link(vase)
vase.location = (-0.37, 0.17, 0)
for p in me.polygons: p.use_smooth = True
vase.modifiers.new('solid', 'SOLIDIFY').thickness = 0.004
vm = mat('vase', S_.get('vase', (0.09, 0.07, 0.05)), rough=0.45, metal=0.35 if S_.get('vase', (0.09,))[0] < 0.3 else 0.0)
vnt = vm.node_tree; vb = vnt.nodes['Principled BSDF']
vor = vnt.nodes.new('ShaderNodeTexVoronoi'); vor.inputs['Scale'].default_value = 160
vr = vnt.nodes.new('ShaderNodeValToRGB'); vr.color_ramp.elements[0].position = 0.08
vc = S_.get('vase', (0.09, 0.07, 0.05)); light_vase = vc[0] > 0.3
vr.color_ramp.elements[0].color = ((0.45, 0.4, 0.34, 1) if light_vase else (0.5, 0.4, 0.26, 1)); vr.color_ramp.elements[1].color = ((*vc, 1) if light_vase else (0.06, 0.05, 0.04, 1))
vnt.links.new(vor.outputs['Distance'], vr.inputs['Fac']); vnt.links.new(vr.outputs['Color'], vb.inputs['Base Color'])
noise_bump(vm, scale=300, strength=0.08)
vase.data.materials.append(vm)

# --- pampas: a few arched stems out of the vase, each with a fluffy plume of short fibres at the top
tan = (0.58, 0.43, 0.26)
stem_m = mat('stem', (0.5, 0.38, 0.24), rough=0.6)
fib = bpy.data.materials.new('fibre'); fib.use_nodes = True
fnt = fib.node_tree
hb = fnt.nodes.new('ShaderNodeBsdfHairPrincipled'); hb.parametrization = 'COLOR'
hb.inputs['Color'].default_value = (*tan, 1); hb.inputs['Roughness'].default_value = 0.65; hb.inputs['Radial Roughness'].default_value = 0.8
fnt.links.new(hb.outputs['BSDF'], fnt.nodes['Material Output'].inputs['Surface'])
neck = Vector((-0.37, 0.17, 0.40))
stems = [(-58, 0.36, -8), (-40, 0.42, 6), (-24, 0.45, -4), (-10, 0.47, 10), (3, 0.45, -6), (15, 0.40, 4), (26, 0.34, -10), (-32, 0.32, 24), (8, 0.33, 22)]
for k, (ang, length, yaw) in enumerate(stems):
    a = math.radians(ang); yw = math.radians(yaw)
    d = Vector((math.sin(a) * math.cos(yw), math.sin(yw) * 0.6, math.cos(a))).normalized()
    p0 = neck + Vector((random.uniform(-0.01, 0.01), random.uniform(-0.01, 0.01), 0))
    p1 = p0 + d * length * 0.5
    p2 = p0 + d * length + Vector((math.sin(a) * 0.06, 0, -0.03 * abs(math.sin(a))))   # a soft outward droop
    cu = bpy.data.curves.new(f'stem{k}', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = 0.0012; cu.bevel_resolution = 2
    sp = cu.splines.new('BEZIER'); sp.bezier_points.add(2)
    for bp, co in zip(sp.bezier_points, (p0, p1, p2)):
        bp.co = co; bp.handle_left_type = bp.handle_right_type = 'AUTO'
    ob = bpy.data.objects.new(f'stem{k}', cu); sc.collection.objects.link(ob); cu.materials.append(stem_m)
    # plume around the top 40% of the stem
    tip_dir = (p2 - p1).normalized()
    centre = p2 - tip_dir * (length * 0.2)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=1, location=centre)
    pl = bpy.context.object; pl.name = f'plume{k}'
    pl.scale = (0.02, 0.02, length * 0.26)
    pl.rotation_euler = tip_dir.to_track_quat('Z', 'Y').to_euler()
    bpy.ops.object.transform_apply(scale=True)
    psy = pl.modifiers.new('fluff', 'PARTICLE_SYSTEM').particle_system
    f = psy.settings; psy.seed = k + 3
    f.type = 'HAIR'; f.count = 1800; f.hair_length = 0.045; f.hair_step = 5
    f.use_advanced_hair = True; f.emit_from = 'FACE'; f.use_emit_random = True
    f.normal_factor = 0.011; f.factor_random = 0.007; f.tangent_factor = 0.004   # advanced hair: velocity sets the length
    f.child_type = 'SIMPLE'; f.child_percent = 12; f.rendered_child_count = 12; f.child_radius = 0.012
    f.roughness_1 = 0.01; f.roughness_2 = 0.02; f.roughness_endpoint = 0.012
    f.radius_scale = 0.00035; f.root_radius = 1.0; f.tip_radius = 0.3
    pl.data.materials.append(fib); f.material = 1
    pl.show_instancer_for_render = False

if S_['props'] == 'books' and not WINE:
    # vase with pampas further left, books with a bowl between vase and frame
    for o in list(bpy.data.objects):
        if o.name.startswith(('vase', 'stem', 'plume')):
            o.location.x -= 0.09
    covers = [(0.12, 0.13, 0.12), (0.55, 0.5, 0.42), (0.2, 0.16, 0.13)]
    z = 0.0
    for k, (w, d, h, rot, col) in enumerate([(0.27, 0.20, 0.03, 4, covers[0]), (0.24, 0.18, 0.026, -3, covers[1]), (0.22, 0.165, 0.022, 7, covers[2])]):
        cover = mat(f'cover{k}', col, rough=0.7); pages = mat(f'pages{k}', (0.85, 0.8, 0.7), rough=0.9)
        box(f'book{k}', (w, d, h), (-0.19, 0.13, z + h / 2), cover, rot=(0, 0, math.radians(rot)))
        box(f'pages{k}', (w - 0.01, d - 0.006, h - 0.004), (-0.185, 0.128, z + h / 2), pages, rot=(0, 0, math.radians(rot)))
        z += h
    prof_b = [(0.0, 0.0), (0.03, 0.0), (0.05, 0.012), (0.062, 0.03), (0.066, 0.045)]
    vs, fs, N = [], [], 64
    for i in range(N):
        a = 2 * math.pi * i / N
        for (r, zz) in prof_b: vs.append((r * math.cos(a), r * math.sin(a), zz))
    L = len(prof_b)
    for i in range(N):
        for j in range(L - 1):
            a0, a1 = i * L + j, ((i + 1) % N) * L + j
            fs.append((a0, a1, a1 + 1, a0 + 1))
    me = bpy.data.meshes.new('bowl'); me.from_pydata(vs, [], fs); me.update()
    for pp in me.polygons: pp.use_smooth = True
    bowl = bpy.data.objects.new('bowl', me); sc.collection.objects.link(bowl); bowl.location = (-0.2, 0.13, z)
    bowl.modifiers.new('s', 'SOLIDIFY').thickness = 0.004
    bowl.data.materials.append(mat('bowl', S_['bowl'][0], rough=0.35 if S_['bowl'][1] else 0.5, metal=S_['bowl'][1]))

# --- optional: a glass of red wine in place of the vase and pampas
if WINE:
    for o in list(bpy.data.objects):
        if o.name.startswith(('vase', 'stem', 'plume')):
            bpy.data.objects.remove(o, do_unlink=True)
    def lathe(name, prof, loc, n=72, cap=False):
        vs, fs = [], []
        for i in range(n):
            a = 2 * math.pi * i / n
            for (r, z) in prof: vs.append((r * math.cos(a), r * math.sin(a), z))
        L = len(prof)
        for i in range(n):
            for j in range(L - 1):
                a0, a1 = i * L + j, ((i + 1) % n) * L + j
                fs.append((a0, a1, a1 + 1, a0 + 1))
        if cap:
            top = len(vs); vs.append((0, 0, prof[-1][1])); bot = len(vs); vs.append((0, 0, prof[0][1]))
            for i in range(n):
                a0, a1 = i * L + L - 1, ((i + 1) % n) * L + L - 1
                fs.append((a0, a1, top))
                b0, b1 = i * L, ((i + 1) % n) * L
                fs.append((b1, b0, bot))
        me = bpy.data.meshes.new(name); me.from_pydata(vs, [], fs); me.update()
        for pp in me.polygons: pp.use_smooth = True
        ob = bpy.data.objects.new(name, me); sc.collection.objects.link(ob); ob.location = loc
        return ob
    gx, gy = -0.10, 0.03
    glass_prof = [(0.0, 0.0), (0.037, 0.0), (0.038, 0.002), (0.030, 0.004), (0.006, 0.008), (0.0042, 0.02), (0.0038, 0.085),
                  (0.006, 0.094), (0.016, 0.100), (0.030, 0.112), (0.040, 0.132), (0.0435, 0.152), (0.042, 0.175),
                  (0.038, 0.198), (0.0345, 0.218)]
    g = lathe('wineglass', glass_prof, (gx, gy, 0))
    g.modifiers.new('s', 'SOLIDIFY').thickness = 0.0012
    g.data.materials.append(mat('glass2', (1, 1, 1), rough=0.0, **{'Transmission Weight': 1.0, 'IOR': 1.5}))
    wine_prof = [(0.0, 0.1005), (0.014, 0.1015), (0.028, 0.1125), (0.0385, 0.132), (0.0415, 0.148)]
    w = lathe('wine', wine_prof, (gx, gy, 0), cap=True)
    wm = bpy.data.materials.new('wine'); wm.use_nodes = True
    wnt = wm.node_tree; wnt.nodes.remove(wnt.nodes['Principled BSDF'])
    gb = wnt.nodes.new('ShaderNodeBsdfGlass'); gb.inputs['IOR'].default_value = 1.34; gb.inputs['Roughness'].default_value = 0.0
    va = wnt.nodes.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value = (0.7, 0.03, 0.07, 1); va.inputs['Density'].default_value = 45
    outn = wnt.nodes['Material Output']
    wnt.links.new(gb.outputs['BSDF'], outn.inputs['Surface']); wnt.links.new(va.outputs['Volume'], outn.inputs['Volume'])
    w.data.materials.append(wm)

# --- candles: smoky glass, wax, flame
def candle(x, y):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.036, depth=0.085, location=(x, y, 0.0425))
    g = bpy.context.object; g.modifiers.new('s', 'SOLIDIFY').thickness = 0.003
    bpy.ops.object.shade_smooth()
    gmat = mat('smoke', (0.35, 0.25, 0.18), rough=0.05, **{'Transmission Weight': 1.0, 'IOR': 1.5})
    g.data.materials.append(gmat)
    bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=0.031, depth=0.02, location=(x, y, 0.016))
    w = bpy.context.object; w.data.materials.append(mat('wax', (0.95, 0.9, 0.82), rough=0.4, **{'Subsurface Weight': 0.6}))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.006, location=(x, y, 0.036))
    f = bpy.context.object; f.scale = (0.6, 0.6, 2.0)
    fm = bpy.data.materials.new('flame'); fm.use_nodes = True
    fnt = fm.node_tree; fnt.nodes.remove(fnt.nodes['Principled BSDF'])
    e = fnt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (1.0, 0.62, 0.25, 1); e.inputs['Strength'].default_value = 60
    fnt.links.new(e.outputs['Emission'], fnt.nodes['Material Output'].inputs['Surface']); f.data.materials.append(fm)
    bpy.ops.object.light_add(type='POINT', location=(x, y, 0.045))
    l = bpy.context.object; l.data.energy = 1.6; l.data.color = (1.0, 0.6, 0.28); l.data.shadow_soft_size = 0.008
# candles left out (looked fake): candle(-0.08, 0.08); candle(0.0, 0.11)

# --- light: a warm downlight washing the wall from above left, faint fill
bpy.ops.object.light_add(type='SPOT', location=(0.05, 0.02, 1.2))
sp = bpy.context.object; sp.data.energy = S_['spot']; sp.data.color = (1.0, 0.78, 0.55)
sp.data.spot_size = math.radians(95); sp.data.spot_blend = 1.0; sp.data.shadow_soft_size = 0.05
sp.rotation_euler = (math.radians(14), math.radians(4), 0)
bpy.ops.object.light_add(type='AREA', location=(0.6, -1.2, 0.6))
fl = bpy.context.object; fl.data.energy = 6; fl.data.size = 1.2; fl.data.color = (1.0, 0.85, 0.7)
fl.rotation_euler = (math.radians(70), 0, math.radians(25))
world = bpy.data.worlds.new('w'); sc.world = world; world.use_nodes = True
world.node_tree.nodes['Background'].inputs['Color'].default_value = (0.09, 0.075, 0.06, 1) if WINE else (0.02, 0.016, 0.013, 1)

# --- camera
bpy.ops.object.camera_add(location=(0.0, -1.22, 0.40))
cam = bpy.context.object; sc.camera = cam; cam.data.lens = 38
target = Vector((-0.05, 0.18, 0.34))
if WINE:
    cam.location = (0.05, -1.05, 0.225); cam.data.lens = 44; target = Vector((0.06, 0.18, 0.28))
if HERO:
    cam.location = (-0.57, -2.22, 0.44); cam.data.lens = 35; target = Vector((-0.57, 0.31, 0.44))
cam.rotation_euler = (target - cam.location).to_track_quat('-Z', 'Y').to_euler()
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector((cx, cy, cz)) - cam.location).length; cam.data.dof.aperture_fstop = 11.0

sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SAMPLES; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 12; sc.cycles.transmission_bounces = 12; sc.cycles.volume_bounces = 2
sc.render.resolution_x = int((2000 if HERO else 1080) * RES); sc.render.resolution_y = int((1000 if HERO else 1350) * RES)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = 0.3
sc.render.film_transparent = False
sc.render.filepath = OUT
bpy.ops.render.render(write_still=True)
print('written', OUT)
