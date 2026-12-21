from PIL import Image, ImageDraw, ImageFilter
import random, math
RING=(0,0,0,0);GLOW=(0,0,0,0)
S=2048; C=S//2; R=int(236/512*S); W=int(18/512*S)
head=Image.open('neg-cabeza.png'); sat=Image.open('saturno.png')
def fondo():
    bg=Image.new('RGBA',(S,S),(0,0,0,255)); d=ImageDraw.Draw(bg)
    for r in range(S,0,-8):   # degradado radial azul noche
        t=r/S; col=(int(8+16*(1-t)),int(20+28*(1-t)),int(38+44*(1-t)),255)
        d.ellipse((C*1.25-r,C*0.7-r,C*1.25+r,C*0.7+r),fill=col)
    return bg
def estrellas(im,n,seed,zonas):
    random.seed(seed); d=ImageDraw.Draw(im)
    for x,y,r in zonas:
        g=Image.new('RGBA',(S,S),(0,0,0,0)); dg=ImageDraw.Draw(g); dg.ellipse((x-r*4,y-r*4,x+r*4,y+r*4),fill=(200,225,255,90))
        im.alpha_composite(g.filter(ImageFilter.GaussianBlur(r*1.5)))
        d.ellipse((x-r,y-r,x+r,y+r),fill=(255,255,255,255))
def make(name,sat_w,sat_xy,head_box,stars):
    im=fondo()
    estrellas(im,0,1,stars)
    s=sat.resize((sat_w,int(sat_w*sat.height/sat.width)),Image.LANCZOS)
    glow=Image.new('RGBA',(S,S),(0,0,0,0)); ga=s.split()[3]
    gl=Image.new('RGBA',s.size,GLOW); gl.putalpha(ga.point(lambda v:int(v*0.45)))
    glow.alpha_composite(gl,sat_xy); im.alpha_composite(glow.filter(ImageFilter.GaussianBlur(40)))
    im.alpha_composite(s,sat_xy)
    x,y,w=head_box; h=head.resize((w,int(w*head.height/head.width)),Image.LANCZOS)
    sh=Image.new('RGBA',(S,S),(0,0,0,0)); shp=Image.new('RGBA',h.size,(0,0,0,0)); shp.putalpha(h.split()[3].point(lambda v:int(v*0.7)))
    sh.alpha_composite(shp,(x+14,y+20)); im.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)))
    im.alpha_composite(h,(x,y))
    m=Image.new('L',(S,S),0); ImageDraw.Draw(m).ellipse((C-R,C-R,C+R,C+R),fill=255)
    out=Image.new('RGBA',(S,S),(10,26,42,255)); out.paste(im,(0,0),m)
    ImageDraw.Draw(out).ellipse((C-R-W//2,C-R-W//2,C+R+W//2,C+R+W//2),outline=RING,width=W)
    out=out.resize((1024,1024),Image.LANCZOS); out.save(f'icono-{name}.png')
    # versión adaptable (maskable): sin aro, todo el cuadrado, contenido dentro del 80 %
    return out



stars=[(1250,330,9),(1750,1450,7),(1350,1720,6),(1000,330,5),(1640,380,6)]
RING=(255,255,255,255)
GLOW=(255,190,110,0); make('N1',1150,(800,600),(-70,420,800),stars)
sat=Image.open('saturno-blanco.png'); GLOW=(200,220,255,0); make('N2',1150,(800,600),(-70,420,800),stars)
