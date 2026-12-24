import bpy, numpy as np, sys, math
out,W,H,width_m,samples,thr,seed=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5]),int(sys.argv[6]),int(sys.argv[7])
rng=np.random.default_rng(seed); hm=width_m*H/W
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
Lx,Ly=width_m*1.08,hm*1.08
def noise(nx,ny,beta,lo,hi):  # smooth random field, wavelengths lo..hi metres
    fx=np.fft.fftfreq(nx,Lx/nx)[:,None]; fy=np.fft.rfftfreq(ny,Ly/ny)[None,:]
    f=np.hypot(fx,fy); f[0,0]=1; a=f**(-beta/2)*(f>1/hi)*(f<1/lo)
    z=np.fft.irfft2(a*np.exp(2j*np.pi*rng.random(f.shape)),s=(nx,ny)); return z/z.std()
res=0.0032; nx,ny=int(Lx/res)//2*2,int(Ly/res)//2*2
h=.022*noise(nx,ny,3.2,.12,1.6)+.0075*noise(nx,ny,2.6,.02,.14)+.0022*noise(nx,ny,1.5,.007,.025)
# crumbs: the soil breaks in lumps, not in waves
h+=.006*np.abs(noise(nx,ny,2.2,.03,.12))
xs=np.linspace(-Lx/2,Lx/2,nx); ys=np.linspace(-Ly/2,Ly/2,ny)
def mesh(name,v,f,col,mat,smooth):
    m=bpy.data.meshes.new(name); k=f.shape[1]
    m.vertices.add(len(v)); m.vertices.foreach_set('co',v.astype('f4').ravel())
    m.loops.add(f.size); m.loops.foreach_set('vertex_index',f.astype('i4').ravel())
    m.polygons.add(len(f)); m.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype='i4'))
    m.update(calc_edges=True); m.polygons.foreach_set('use_smooth',np.full(len(f),smooth))
    a=m.color_attributes.new('c','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.c_[col,np.ones(len(col))].astype('f4').ravel())
    m.materials.append(mat); sc.collection.objects.link(bpy.data.objects.new(name,m))
def material(name,bump,scale,rough):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; b=n['Principled BSDF'] if 'Principled BSDF' in n else n.new('ShaderNodeBsdfPrincipled')
    c=n.new('ShaderNodeVertexColor'); c.layer_name='c'; g=n.new('ShaderNodeTexCoord'); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=8; t.inputs['Roughness'].default_value=.68
    r=n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value=.3; r.inputs['From Max'].default_value=.7; r.inputs['To Min'].default_value=.55; r.inputs['To Max'].default_value=1.35
    x=n.new('ShaderNodeVectorMath'); x.operation='SCALE'; p=n.new('ShaderNodeBump'); p.inputs['Strength'].default_value=bump; p.inputs['Distance'].default_value=.006
    l.new(g.outputs['Object'],t.inputs['Vector']); f=t.outputs[0]; l.new(f,r.inputs['Value']); l.new(c.outputs['Color'],x.inputs[0]); l.new(r.outputs[0],x.inputs['Scale']); l.new(x.outputs[0],b.inputs['Base Color'])
    l.new(f,p.inputs['Height']); l.new(p.outputs[0],b.inputs['Normal']); b.inputs['Roughness'].default_value=rough; b.inputs['Specular IOR Level'].default_value=.22; return m
earth=material('earth',1.,130,.95); rock=material('rock',.35,60,.72)
dark,mid,sand=np.array([.050,.027,.014]),np.array([.115,.062,.032]),np.array([.21,.125,.066])
def soilcol(t): t=np.clip(t,0,1)[...,None]; return np.where(t<.5,dark+(mid-dark)*t*2,mid+(sand-mid)*(t-.5)*2)
patch=.42+.15*noise(nx,ny,3.,.25,2.5)+.07*noise(nx,ny,2.,.03,.25)
patch-=.32*np.clip((ys[None,:]-(Ly/2-.42))/.4,0,1)   # dark topsoil near the surface
X,Y=np.meshgrid(xs,ys,indexing='ij'); v=np.c_[X.ravel(),Y.ravel(),h.ravel()]; i=(np.arange(nx-1)[:,None]*ny+np.arange(ny-1)[None,:]).ravel()
mesh('wall',v,np.c_[i,i+ny,i+ny+1,i+1],soilcol(patch).reshape(-1,3),earth,True)
def ico(n):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n,radius=1); o=bpy.context.object; m=o.data
    a=np.empty(len(m.vertices)*3,'f4'); m.vertices.foreach_get('co',a); f=np.empty(len(m.polygons)*3,'i4'); m.polygons.foreach_get('vertices',f); bpy.data.objects.remove(o); return a.reshape(-1,3),f.reshape(-1,3)
def lumps(name,n,rmin,rmax,pw,sub,rough,colf,mat,sink,smooth,cut=.72):
    V,F=ico(sub); u=rng.random(n); r=(rmin**-pw+u*(rmax**-pw-rmin**-pw))**(-1/pw)
    # lumps gather in drifts
    cx=rng.random(n*4)*Lx-Lx/2; cy=rng.random(n*4)*Ly-Ly/2; ix=((cx+Lx/2)/Lx*(nx-1)).astype(int); iy=((cy+Ly/2)/Ly*(ny-1)).astype(int)
    D=noise(nx,ny,2.6,.1,.9); k=np.argsort(-(D[ix,iy]+rng.gumbel(size=n*4)*.9))[:n]; cx,cy,ix,iy=cx[k],cy[k],ix[k],iy[k]
    d=np.ones((n,len(V)))
    for q in range(5):
        a=rng.normal(size=(n,3)); a/=np.linalg.norm(a,axis=1)[:,None]; s=a@V.T; d+=rough*np.sin(s*(2+q*1.3)+rng.random((n,1))*6.28)*(.8**q)
        d=np.minimum(d,(cut+.3*rng.random((n,1)))/np.clip(s,.05,None)) if q<5 else d   # flat broken faces
    P=V[None]*d[...,None]*(np.array([1,.82,.7])*(.8+.4*rng.random((n,3))))[:,None,:]
    Q=np.linalg.qr(rng.normal(size=(n,3,3)))[0]; P=np.einsum('nij,nvj->nvi',Q,P)*r[:,None,None]
    P+=np.c_[cx,cy,h[ix,iy]+r*sink][:,None,:]; C=colf(patch[ix,iy],n); C=np.repeat(C[:,None,:],len(V),1)
    mesh(name,P.reshape(-1,3),(F[None]+np.arange(n)[:,None,None]*len(V)).reshape(-1,3),C.reshape(-1,3),mat,smooth)
A=Lx*Ly
clod=lambda t,n:soilcol(t+rng.normal(0,.13,n))*(.85+.3*rng.random((n,1)))
def stone(t,n):
    base=np.array([[.17,.15,.13],[.12,.11,.105],[.22,.17,.12],[.15,.10,.075]])[rng.integers(0,4,n)]; return base*(.55+.5*rng.random((n,1)))
lumps('crumb',int(6500*A),.0032,.013,2.1,1,.13,clod,earth,.25,False)
lumps('clod',int(300*A),.010,.046,2.5,4,.17,clod,earth,-.05,True,.42)
lumps('stone',int(26*A),.009,.036,2.0,3,.045,stone,rock,-.05,True)
# fine roots near the surface
rc=bpy.data.curves.new('roots','CURVE'); rc.dimensions='3D'; rc.bevel_depth=.0011; rc.bevel_resolution=1
for _ in range(int(15*Lx)):
    x=rng.random()*Lx-Lx/2; y=Ly/2-rng.random()**1.6*.55; a=-math.pi/2+rng.normal(0,.9); n=int(rng.integers(10,34)); s=rc.splines.new('POLY'); s.points.add(n-1)
    for j in range(n):
        q=np.clip(int((x+Lx/2)/Lx*nx),0,nx-1),np.clip(int((y+Ly/2)/Ly*ny),0,ny-1); s.points[j].co=(x,y,h[q]+.006+.006*math.sin(j*.7),1); s.points[j].radius=1.5*(1-j/n)+.25; a+=rng.normal(0,.28); x+=.012*math.cos(a); y+=.012*math.sin(a)
rm=bpy.data.materials.new('root'); rm.use_nodes=True; b=[q for q in rm.node_tree.nodes if q.type=='BSDF_PRINCIPLED'][0]; b.inputs['Base Color'].default_value=(.20,.125,.07,1); b.inputs['Roughness'].default_value=.85; rc.materials.append(rm); sc.collection.objects.link(bpy.data.objects.new('roots',rc))
def lamp(kind,e,rot,size,col):
    d=bpy.data.lights.new(kind,'SUN'); d.energy=e; d.angle=size; d.color=col; o=bpy.data.objects.new(kind,d); o.rotation_euler=rot; sc.collection.objects.link(o)
lamp('key',3.6,(math.radians(-62),math.radians(14),0),math.radians(9),(1,.93,.82))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=[q for q in w.node_tree.nodes if q.type=='BACKGROUND'][0]; bg.inputs[0].default_value=(.75,.85,1,1); bg.inputs[1].default_value=.32
c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=max(width_m,hm); o=bpy.data.objects.new('c',c); o.location=(0,0,3); sc.collection.objects.link(o); sc.camera=o
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=samples; cy.use_adaptive_sampling=True; cy.adaptive_threshold=.03; cy.use_denoising=True; cy.max_bounces=3; cy.diffuse_bounces=2
sc.render.threads_mode='FIXED'; sc.render.threads=thr; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.view_settings.view_transform='AgX'; sc.render.image_settings.file_format='PNG'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
