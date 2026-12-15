"""Rebuild the original Kanalnaya street assets with the Unreal Python commandlet."""
import json
import math
import random
from functools import lru_cache
from pathlib import Path
import unreal as u

data = json.loads((Path(__file__).resolve().parents[1] / 'Content/Data/Kanalnaya.json').read_text('utf8'))
rng = random.Random(77)
assets = u.EditorAssetLibrary
editor = u.get_editor_subsystem(u.LevelEditorSubsystem)
actors = u.get_editor_subsystem(u.EditorActorSubsystem)
level = '/Game/Kanalnaya'
folder = '/Game/Street/'
if assets.does_asset_exist(level):
    if not editor.load_level(level):
        raise RuntimeError('Cannot open Kanalnaya')
    for actor in actors.get_all_level_actors():
        if actor.actor_has_tag('KonturGenerated'):
            actors.destroy_actor(actor)
elif not editor.new_level(level):
    raise RuntimeError('Cannot create Kanalnaya')


def street_material():
    name = 'M_Evening'
    if assets.does_asset_exist(folder+name):
        return assets.load_asset(folder+name)
    mat = u.AssetToolsHelpers.get_asset_tools().create_asset(name, folder.rstrip('/'), u.Material, u.MaterialFactoryNew())
    mat.set_editor_property('shading_model', u.MaterialShadingModel.MSM_UNLIT)
    mat.set_editor_property('two_sided', True)
    graph = u.MaterialEditingLibrary
    color = graph.create_material_expression(mat, u.MaterialExpressionVertexColor, -600, 0)
    scale = graph.create_material_expression(mat, u.MaterialExpressionMultiply, -340, 0)
    scale.set_editor_property('const_b', 3.0)
    graph.connect_material_expressions(color, '', scale, 'A')
    graph.connect_material_property(scale, '', u.MaterialProperty.MP_EMISSIVE_COLOR)
    assets.save_loaded_asset(mat)
    return mat


material = street_material()


def spawn(cls, name, pos=(0, 0, 0), yaw=0):
    a = actors.spawn_actor_from_class(cls, u.Vector(*pos), u.Rotator(yaw=yaw))
    a.set_actor_label(name)
    a.set_editor_property('tags', ['KonturGenerated'])
    return a


@lru_cache(None)
def rgb(hex_color):
    return tuple((v/255.)**2.2 for v in bytes.fromhex(hex_color))


def tint(c, intensity=1.):
    if isinstance(c, str):
        c = rgb(c)
    return tuple(v*intensity for v in c)


def mix(a, b, t):
    return tuple(x+(y-x)*t for x, y in zip(tint(a), tint(b)))


class Mesh:
    def __init__(self, name, origin=(0, 0, 0)):
        self.name, self.origin = name, origin
        self.verts, self.tris, self.colors, self.uv = [], [], [], []

    def face(self, vertices, colors):
        i = len(self.verts)
        for j, (pos, col) in enumerate(zip(vertices, colors)):
            self.verts.append(u.Vector(*pos))
            r, g, b = tint(col)
            self.colors.append(u.LinearColor(min(1.,r/3),min(1.,g/3),min(1.,b/3),1.))
            self.uv.append(u.Vector2D(*[(0,0),(1,0),(1,1),(0,1)][j]))
        self.tris.append(u.IntVector(i,i+1,i+2))
        if len(vertices)==4:
            self.tris.append(u.IntVector(i,i+2,i+3))

    def box(self, x, y, z, dx, dy, dz, color):
        v = [(x+dx*(a-.5), y+dy*(b-.5), z+dz*(c-.5))
             for c in range(2) for b in range(2) for a in range(2)]
        for indices, light in [((4,6,7,5),1.28),((0,1,3,2),.42),((0,2,6,4),.94),
                               ((1,5,7,3),.78),((0,4,5,1),.60),((2,3,7,6),.70)]:
            self.face([v[k] for k in indices], [tint(color,light*(1 if k>3 else .83)) for k in indices])

    def cone(self, x,y,z,r,h,c,n=9,top=0):
        for k in range(n):
            a,b = math.tau*k/n, math.tau*(k+1)/n
            def p(angle,radius,height):
                return (x+math.cos(angle)*radius,y+math.sin(angle)*radius,z+height)
            color = tint(c,.8-.27*math.cos(a)+.12*math.sin(a))
            face = [p(a,r,0),p(a,top,h),p(b,r,0)]
            if top:
                face.insert(2,p(b,top,h))
                self.face([(x,y,z+h),p(b,top,h),p(a,top,h)],[c]*3)
            self.face(face,[tint(color,1.22 if 0<i<len(face)-1 else .8) for i in range(len(face))])

    def save(self, collision=True):
        buffers = u.GeometryScriptSimpleMeshBuffers()
        buffers.vertices, buffers.triangles = self.verts, self.tris
        buffers.vertex_colors, buffers.uv0 = self.colors, self.uv
        geo = u.DynamicMesh()
        u.GeometryScript_MeshEdits.append_buffers_to_mesh(geo,buffers)
        path = folder+'SM_'+self.name
        if assets.does_asset_exist(path):
            mesh = assets.load_asset(path)
            opts = u.GeometryScriptCopyMeshToAssetOptions()
            opts.enable_recompute_normals = opts.enable_recompute_tangents = True
            _, status = u.GeometryScript_AssetUtils.copy_mesh_to_static_mesh(geo,mesh,opts,u.GeometryScriptMeshWriteLOD())
        else:
            opts = u.GeometryScriptCreateNewStaticMeshAssetOptions()
            opts.enable_recompute_normals = opts.enable_recompute_tangents = True
            opts.enable_collision = collision
            opts.collision_mode = u.CollisionTraceFlag.CTF_USE_COMPLEX_AS_SIMPLE
            mesh, status = u.GeometryScript_NewAssetUtils.create_new_static_mesh_asset_from_mesh(geo,path,opts)
        if not mesh or status != u.GeometryScriptOutcomePins.SUCCESS:
            raise RuntimeError('Cannot build '+self.name)
        mesh.set_material(0,material)
        assets.save_loaded_asset(mesh)
        actor = spawn(u.StaticMeshActor, self.name, self.origin)
        comp = actor.static_mesh_component
        comp.set_static_mesh(mesh)
        if not collision:
            comp.set_collision_enabled(u.CollisionEnabled.NO_COLLISION)
        u.log('K77 built '+path+' '+str(len(self.tris))+' triangles')


# Back-lit block lettering. Keep street names legible without platform font assets.
glyphs = {
    'К':[17,18,20,24,20,18,17], 'О':[14,17,17,17,17,17,14],
    'Ф':[4,14,21,21,21,14,4], 'Е':[31,16,16,30,16,16,31],
    'П':[31,17,17,17,17,17,17], 'А':[14,17,17,31,17,17,17],
    'Р':[30,17,17,30,16,16,16], 'Н':[17,17,17,31,17,17,17],
    'Я':[15,17,17,15,5,9,17], 'И':[17,17,19,21,25,17,17],
    'Г':[31,16,16,16,16,16,16], 'Ш':[21,21,21,21,21,21,31],
    'Л':[7,9,9,9,9,9,17], '1':[4,12,4,4,4,4,14],
    '4':[2,6,10,18,31,2,2], '3':[30,1,1,14,1,1,30],
    '0':[14,17,17,17,17,17,14], '7':[31,1,2,4,8,8,8], ' ':[0]*7
}
glow = (2.90,1.58,.58)
cream = (2.7,2.19,1.25)
ink = '172438'
snow = 'abc3d7'


def sign(m,x,y,z,text,size,side=1):
    for i, char in enumerate(text):
        for row, bits in enumerate(glyphs[char]):
            for k in range(5):
                if bits & (16>>k):
                    cy = y+side*((i-(len(text)-1)*.5)*6.5+k-2)*size
                    cz = z+(3-row)*size
                    d = .51*size
                    m.face([(x,cy-d,cz-d),(x,cy-d,cz+d),(x,cy+d,cz+d),(x,cy+d,cz-d)], [cream]*4)


def attendant(m,x,y,face,coat,hat):
    # A bundled-up adult, facing out of the window or towards the street.
    b = m.box
    for side in (-1,1):
        b(x,y+side*11,44,20,19,79,'293349')
        b(x+face*5,y+side*11,7,32,20,14,ink)
        b(x+face*4,y+side*29,99,22,14,49,coat)
        b(x+face*7,y+side*29,74,18,13,15,'69433d')
    m.cone(x,y,68,30,57,coat,10,25)
    b(x+face*25,y,99,3,3,55,ink)
    m.cone(x,y,122,22,13,hat,10,20)
    b(x+face*22,y+12,113,6,11,34,hat)
    m.cone(x,y,134,11,28,'e9a178',10,16)
    for side in (-1,1):
        b(x+face*13,y+side*5,149,2,2.7,3,ink)
        b(x+face*13,y+side*5,153,2,7,1.4,'58312c')
    b(x+face*14,y,145,4,3,4,'cc7454')
    b(x+face*12,y,140,2,6,1,'85453e')
    m.cone(x,y,157,18,8,hat,10,18)
    m.cone(x,y,165,17,14,hat,10,9)


def store(lot):
    center, y = lot['xy']
    style = lot['style']
    width, depth = lot['width'], lot['depth']
    name, letters, paint = [('Bakery','ПЕКАРНЯ','b6432f'),('Books','КНИГИ','20776d'),('Coffee','КОФЕ','97334a')][style]
    m = Mesh(name,(center-depth/2,y,0))
    b = m.box
    b(depth/2,0,184,depth,width,368,'493847')
    for side in (-1,1):
        for j in range(11):
            b(22+j*41,side*(width/2+2),169,35,6,300,'624654')
        b(depth/2,side*(width/2+4),323,depth,11,86,paint)
        b(depth/2,side*(width/2+7),282,depth,11,5,'e2ad70')
        b(depth/2,side*(width/2+4),40,depth,11,80,ink)
    b(depth/2,0,371,depth+35,width+30,24,ink)
    b(depth/2-12,0,390,depth+72,width+42,16,snow)
    b(-7,0,323,20,width,86,paint)
    sign(m,-19,0,324,letters,8.2)
    for end in (-1,1):
        b(-9,end*371,140,24,32,276,paint)
        b(-9,end*371,42,26,34,84,ink)
    b(-12,0,139,18,710,201,'f79a45' if style!=1 else 'f2ba72')
    for j in range(11):
        b(-23,-320+j*64,143,4,4,218,'653c3a')
    for j in (-1,1):
        b(-26,j*285,131,16,133,18,'663d35')
        for k in range(7):
            h = rng.randint(18,38)
            b(-26,j*(229+k*18),140+h/2,14,14,h,rng.choice(['b14330','79545b','507b7b','f1d58b']))
        b(-26,j*158,209,5,3,61,'71443e')
        m.cone(-32,j*158,172,22,25,ink,12,7)
        b(-30,j*158,170,14,25,6,cream)
        for k in range(4):
            b(-30,j*(83+k*19),88,25,16,28,'9e4b31')
            b(-30,j*(83+k*19),105,25,16,6,'f9cc88')
    b(-22,0,36,30,728,72,paint)
    b(-28,0,73,35,728,7,'d8a16b')
    for j in (-1,1):
        b(-29,j*211,152,17,13,165,ink)
        b(-34,j*80,158,13,9,155,'53343a')
    b(-24,0,248,15,735,24,'412e36')
    b(-54,0,270,135,800,18,paint)
    for k in range(27):
        b(-120,k*29.4-382,253,9,29.5,24,'f6d6a3' if k%2 else paint)
        b(-112,k*29.4-382,236,7,6,8,glow)
    b(-55,0,284,140,806,10,snow)
    attendant(m,-53,-130,-1,'2a5963' if style!=1 else '5e4654','a54332')
    b(-71,-131,54,31,129,108,'805044')
    b(-72,-131,108,39,143,6,'df9662')
    b(-88,-131,59,4,98,68,paint)
    sign(m,-91,-131,59,'77',5.4)
    if style==2:
        m.cone(-47,2,77,10,35,'187474',12,10)
        m.cone(-47,2,112,10,9,cream,12,10)
        b(-47,13,97,7,5,19,'215953')
    if style==0:
        for j in range(4):
            m.cone(-47, -40+j*26,77,13,17,'ad5327',7,8)
    m.save()


def campus():
    m = Mesh('School1430')
    b = m.box
    front = data['lobby']['xy'][0]+data['lobby']['depth']/2
    back = front-data['lobby']['depth']
    width = data['schoolWidth']
    b(back-720,0,561,1440,width,1122,'8a5858')
    for i in range(-5,6):
        for j in range(3):
            z = 180+j*360
            b(back+5,i*213,z,18,164,226,'313347')
            b(back+16,i*213,z,6,146,201,rng.choice(['f6b357','6a6469','313e57','ed9350']))
            b(back+20,i*213,z,5,7,213,ink)
            b(back+20,i*213,z+48,5,155,7,ink)
            b(back+22,i*213,z-110,30,175,12,snow)
    for z in (353,712,1100):
        b(back+9,0,z,30,width+34,23,'c3a398')
    b(back-708,0,1130,1475,width+62,26,snow)
    b(front-120,0,267,240,840,534,'354960')
    b(front+5,0,158,18,785,280,'e29b5b')
    for k in range(-4,5):
        b(front+18,k*94,150,16,8,296,ink)
    b(front+19,0,222,18,795,8,ink)
    b(front+16,0,416,40,870,159,'265568')
    sign(m,front+42,0,413,'ШКОЛА 1430',10,-1)
    b(front+70,0,304,194,880,24,ink)
    b(front+70,0,320,201,900,13,snow)
    b(front+145,0,287,6,733,6,glow)
    for side in (-1,1):
        b(front+114,side*359,145,16,17,290,ink)
        b(front+31,side*10,116,9,5,44,cream)
    attendant(m,front+90,-112,1,'344761','c57039')
    b(front+46,205,164,8,128,79,'244659')
    sign(m,front+51,205,164,'1430',4,-1)
    m.save()


def fir(m,x,y,h):
    m.cone(x,y,0,14,h*.6,'4c3941',7,10)
    for j in range(5):
        r = h*(.187-j*.021)
        z = h*(.11+j*.14)
        m.cone(x,y,z,r,h*.335,'173844',11)
        m.cone(x,y,z+h*.042,r*.88,h*.316,'8aaabf',11)


def promenade():
    m = Mesh('Boulevard')
    b = m.box
    for lot in data['lots']:
        x,y = lot['xy']
        if lot['type']=='pine':
            fir(m,x,y,690*lot['scale'])
        if lot['type']=='bench':
            for i in (-1,1):
                b(x,y+i*84,25,42,9,50,ink)
                b(x+25,y+i*84,60,6,9,67,ink)
            for j in range(3):
                b(x+(j-1)*16,y,48,14,240,7,'985038')
                b(x+27,y,67+j*13,7,240,11,'aa6147')
            b(x+26,y,100,11,242,4,snow)
    for x,y in lamps:
        m.cone(x,y,0,16,55,ink,10,12)
        m.cone(x,y,54,7,437,'364157',10,5)
        b(x,y,499,46,46,14,ink)
        b(x,y,535,36,36,62,cream)
        for i in (-1,1):
            for j in (-1,1):
                b(x+18*i,y+18*j,535,3,3,62,ink)
        m.cone(x,y,568,44,31,ink,8)
        m.cone(x,y,575,39,30,snow,8)
    for side in (-1,1):
        for y in range(-2700,2950,290):
            if abs(y)>1280:
                fir(m,-135,y,rng.randint(480,775))
            fir(m,3310,y,rng.randint(405,700))
        for x in (280,2160):
            b(x,side*2890,58,920,15,16,ink)
            for j in range(8):
                b(x-440+126*j,side*2890,34,9,9,68,ink)
    m.save()


lamps = [(590,-1240),(590,640),(590,2270),(1830,-2110),(1830,-220),(1830,1780)]


def roadway():
    m = Mesh('Kanalnaya')
    b = m.box
    pools = lamps+[(2400,y) for y in (-1600,400,1500)]+[(-30,0)]
    shadows = [(x,y,65,65) for x,y in lamps]
    for lot in data['lots']:
        x,y = lot['xy']
        if lot['type']=='shop':
            shadows.extend((x-140,y+i,310,135) for i in range(-330,340,120))
        else:
            shadows.append((x,y,105,143))
    for y in range(-2700,2950,290):
        shadows.append((3310,y,132,154))
    def shade(x,y,c):
        d = min(((x-a)**2+(y-b)**2) for a,b in pools)
        t = math.exp(-d/165000)
        ao = min(((x-a)/r)**2+((y-b)/s)**2 for a,b,r,s in shadows)
        return tint(mix(c,'f2ae6f',t*.43),1-.68*math.exp(-ao))
    for x in range(-800,3600,100):
        road = 700<=x<1700
        for y in range(-4400,4400,100):
            asphalt = '293548' if abs(x-1200)!=400 else '435063'
            c = tint(asphalt if road else '849bb9',rng.uniform(.96,1.04))
            quad = [(x,y,0),(x,y+100,0),(x+100,y+100,0),(x+100,y,0)]
            m.face(quad,[shade(i,j,c) for i,j,_ in quad])
    for x in (710,1690):
        b(x,0,2,17,8600,4,'c6d1d5')
    for y in range(-4250,4300,320):
        if abs(y)>310:
            b(1200,y,1,12,168,1,'c2bdaa')
    for x in range(790,1650,101):
        b(x,0,1,47,374,1,'b8c5d1')
    for x in (850,1040,1350,1540):
        for j in range(180):
            y = rng.randint(-3600,3600)
            if abs(y)>200:
                b(x+rng.randint(-10,10),y,.48,rng.randint(3,17),rng.randint(20,86),.5,'1b293c')
    for i in range(370):
        x = rng.choice([678,1720])+rng.randint(-54,54)
        y = rng.randint(-3200,3200)
        if abs(y)>240:
            m.cone(x,y,0,rng.randint(12,46),rng.randint(5,23),'8aa4be',6)
    m.save()


def skyline():
    m = Mesh('Sky')
    m.box(0,0,-40,24000,24000,74,'7086a1')
    # Gradient from apricot on the horizon to midnight blue overhead.
    rings = [(-3500,'e68871'),(300,'f5a57d'),(2500,'b57990'),(5900,'534e85'),(12900,'16284e'),(16600,'101730')]
    def ring(a,h):
        r = math.sqrt(17000**2-h**2)
        return (r*math.cos(a),r*math.sin(a),h)
    for i in range(48):
        a, b = i*math.tau/48, (i+1)*math.tau/48
        for (h,c),(z,d) in zip(rings,rings[1:]):
            m.face([ring(a,h),ring(b,h),ring(b,z),ring(a,z)], [c,c,d,d])
        m.face([ring(a,16600),ring(b,16600),(0,0,17000)],['101730']*3)
    for i in range(440):
        x,y,z = ring(rng.random()*math.tau,rng.uniform(2400,14500))
        r = rng.uniform(2,13)
        m.face([(x-r,y-r,z),(x+r,y+r,z),(x,y,z+r*2)],[cream]*3)
    for i in range(44):
        a,b = i*math.tau/44,(i+1)*math.tau/44
        m.face([(11400,-4700,4810),(11400,-4700+470*math.cos(a),4810+470*math.sin(a)),
                (11400,-4700+470*math.cos(b),4810+470*math.sin(b))],[cream]*3)
    m.save(False)
    blocks = Mesh('Silhouette')
    for side in (-1,1):
        for k in range(-6,7):
            x, y, height = side*rng.randint(6000,8900),k*1580,rng.randint(1020,2940)
            blocks.box(x,y,height/2,1350,1460,height,rng.choice(['494769','5b5171','665573']))
            for row in range(210,height-90,280):
                for col in range(-530,650,231):
                    if rng.random()>.37:
                        blocks.box(x-side*680,y+col,row,19,121,127,rng.choice(['433e60','fbac76','8f7884']))
            blocks.box(x,y+200,height+120,17,13,300,ink)
            blocks.box(x,y+200,height+270,21,21,21,(2,.11,.04))
        for k in range(-3,5):
            h = rng.randint(1600,3000)
            blocks.box(k*1350,side*6430,h/2,1310,740,h,'544f71')
            for z in range(190,h-100,270):
                for w in range(-500,540,220):
                    if rng.random()<.45:
                        blocks.box(k*1350+w,side*6050,z,128,27,117,'da9070')
    blocks.save(False)


roadway()
for entry in data['lots']:
    if entry['type']=='shop':
        store(entry)
campus()
promenade()
skyline()
spawn(u.PlayerStart, 'Kanalnaya start', (210,0,100), -21)
if not editor.save_current_level():
    raise RuntimeError('Could not save '+level)
u.log('K77 street ready')
