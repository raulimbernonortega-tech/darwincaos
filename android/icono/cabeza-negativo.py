from PIL import Image, ImageFilter
import numpy as np
for src in ['../cabeza.png','../cabeza-rellena.png']:
    h=Image.open(src).convert('RGBA'); h=h.resize((h.width*6,h.height*6),Image.LANCZOS)
    a=np.asarray(h).astype(float); rgb=a[...,:3]; al=a[...,3]/255
    v=rgb.max(axis=2)  # brillo (HSV V) para no castigar el azul
    k=np.clip((v-38)/22,0,1)
    m=al*k
    m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(2.5))).astype(float)/255
    m=np.clip((m-0.5)*3+0.5,0,1)   # bordes nítidos
    out=np.zeros(a.shape,dtype='uint8'); out[...,:3]=255; out[...,3]=(m*255).astype('uint8')
    name='neg-'+src.split('/')[-1]; Image.fromarray(out).save(name)
c=Image.new('RGBA',(2400,1700),(10,26,42,255))
for i,f in enumerate(['neg-cabeza.png','neg-cabeza-rellena.png']):
    c.alpha_composite(Image.open(f),(i*1200+40,20))
c.resize((1200,850)).save('neg-ver.png')
