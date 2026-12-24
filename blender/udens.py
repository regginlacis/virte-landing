import bpy, numpy as np, sys, math
out,W,H,samples,thr=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),int(sys.argv[5]); rng=np.random.default_rng(11)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
N=1500; L=9.; f=np.fft.fftfreq(N,L/N); fx,fy=f[:,None],f[None,:N//2+1]; k=np.hypot(fx,fy); k[0,0]=1
ang=np.arctan2(fy,fx); a=k**-1.75*np.exp(-(.55/k)**2)*np.exp(-(k/20)**2)*(.18+np.abs(np.cos(ang-.6))**3)
z=np.fft.irfft2(a*np.exp(2j*np.pi*rng.random(k.shape))*rng.rayleigh(size=k.shape),s=(N,N)); z*=float(sys.argv[6])/z.std()
x=np.linspace(-L/2,L/2,N); X,Y=np.meshgrid(x,x,indexing='ij'); v=np.c_[X.ravel(),Y.ravel(),z.ravel()]; i=(np.arange(N-1)[:,None]*N+np.arange(N-1)[None,:]).ravel(); F=np.c_[i,i+N,i+N+1,i+1]
m=bpy.data.meshes.new('w'); m.vertices.add(len(v)); m.vertices.foreach_set('co',v.astype('f4').ravel()); m.loops.add(F.size); m.loops.foreach_set('vertex_index',F.astype('i4').ravel()); m.polygons.add(len(F)); m.polygons.foreach_set('loop_start',np.arange(0,F.size,4,dtype='i4')); m.update(calc_edges=True); m.polygons.foreach_set('use_smooth',np.ones(len(F),bool))
mt=bpy.data.materials.new('w'); mt.use_nodes=True; b=[q for q in mt.node_tree.nodes if q.type=='BSDF_PRINCIPLED'][0]; b.inputs['Base Color'].default_value=(.0,.085,.16,1); b.inputs['Roughness'].default_value=.035; b.inputs['IOR'].default_value=1.33; m.materials.append(mt); sc.collection.objects.link(bpy.data.objects.new('w',m))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; n=w.node_tree.nodes; l=w.node_tree.links; bg=[q for q in n if q.type=='BACKGROUND'][0]
g=n.new('ShaderNodeTexCoord'); s=n.new('ShaderNodeSeparateXYZ'); r=n.new('ShaderNodeValToRGB'); l.new(g.outputs['Generated'],s.inputs[0]); l.new(s.outputs['Z'],r.inputs[0]); l.new(r.outputs[0],bg.inputs[0]); e=r.color_ramp.elements; e[0].position=0; e[0].color=(.75,.9,1,1); e[1].position=.75; e[1].color=(.05,.2,.42,1); bg.inputs[1].default_value=1.
d=bpy.data.lights.new('s','SUN'); d.energy=1.6; d.angle=.12; o=bpy.data.objects.new('s',d); o.rotation_euler=(math.radians(58),0,math.radians(35)); sc.collection.objects.link(o)
c=bpy.data.cameras.new('c'); c.lens=50; o=bpy.data.objects.new('c',c); o.location=(0,-3.6,2.5); o.rotation_euler=(math.radians(52),0,0); sc.collection.objects.link(o); sc.camera=o
sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=samples; cy.use_denoising=True; cy.max_bounces=3
sc.render.threads_mode='FIXED'; sc.render.threads=thr; sc.render.resolution_x=W; sc.render.resolution_y=H; sc.view_settings.view_transform='AgX'; sc.render.image_settings.file_format='PNG'; sc.render.filepath=out
bpy.ops.render.render(write_still=True)
