from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import numpy as np, math
im=Image.open('../ia/g1.png').convert('RGB'); W,H=im.size
a=np.asarray(im).astype(float)
yy,xx=np.mgrid[0:H,0:W].astype(float)
def ell(cx,cy,A,B,ang):
    c,s=math.cos(math.radians(ang)),math.sin(math.radians(ang))
    x=(xx-cx)*c+(yy-cy)*s; y=-(xx-cx)*s+(yy-cy)*c
    return (x/A)**2+(y/B)**2
outer=ell(690,579,350,70,-32.7)<=1
inner=ell(690,579,218,40,-32.7)<=1
disk=(xx-689)**2+(yy-586)**2<=123**2
v=a.max(axis=2)
ringA=np.clip((v-95)/55,0,1)*np.clip((a[...,0]-a[...,2]-25)/30,0,1)
band=outer&~inner
alpha=np.where(disk,1.0,np.where(band,ringA,0.0))
# disco: más luz para que se vea en pequeño
rgb=a.copy()
L=np.where(disk[...,None], np.clip(a*1.55+18,0,255), a)
out=np.dstack([L,alpha*255]).astype('uint8')
img=Image.fromarray(out,'RGBA')
# suavizar borde del disco
al=img.split()[3].filter(ImageFilter.GaussianBlur(1.2)); img.putalpha(al)
img=img.crop((380,370,1000,800)); img.save('saturno.png')
bg=Image.new('RGBA',img.size,(10,26,42,255)); bg.alpha_composite(img); bg.save('saturno-ver.png')
