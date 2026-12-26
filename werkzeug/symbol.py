"""Druckt das App-Symbol aus der Krähe des Spiels. Aufruf: python3 werkzeug/symbol.py (braucht Pillow)"""
import math,os
from PIL import Image,ImageDraw
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');Z=os.path.join(R,'android/app/src/main/res')
N=432;G=4*N # Android zeigt davon nur den mittleren Kreis mit etwa 66 % Durchmesser
rot=Image.new('RGB',(G,G),'#c1222f');d=ImageDraw.Draw(rot);c=G/2
for i in range(24):
    a=i*math.pi/12;d.polygon([(c,c)]+[(c+math.cos(a+s)*G,c+math.sin(a+s)*G) for s in(-.055,.055)],fill='#8f1722')
r=G*.27;d.ellipse([c-r,c-r,c+r,c+r],fill='#f0e7d6')
k=Image.open(os.path.join(R,'spiel/grafik/bilder/kraehe.webp')).convert('RGBA')
w,h=k.size;kopf=k.crop((int(w*.27),int(h*.03),int(w*.98),int(h*.98)))
b=int(N*.60);kopf=kopf.resize((b,round(b*kopf.height/kopf.width)),Image.LANCZOS)
vorn=Image.new('RGBA',(N,N));vorn.alpha_composite(kopf,(int(N*.215),int(N*.215)))
os.makedirs(Z+'/drawable-nodpi',exist_ok=True);os.makedirs(Z+'/mipmap-anydpi',exist_ok=True)
rot.resize((N,N),Image.LANCZOS).save(Z+'/drawable-nodpi/symbol_hinten.png');vorn.save(Z+'/drawable-nodpi/symbol_vorn.png')
open(Z+'/mipmap-anydpi/symbol.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n    <background android:drawable="@drawable/symbol_hinten" />\n    <foreground android:drawable="@drawable/symbol_vorn" />\n</adaptive-icon>\n')
v=rot.resize((N,N),Image.LANCZOS).convert('RGBA');v.alpha_composite(vorn);m=Image.new('L',(N,N));ImageDraw.Draw(m).ellipse([N*.167,N*.167,N*.833,N*.833],fill=255)
os.makedirs(R+'/test-bilder',exist_ok=True);v.putalpha(m);v.crop((60,60,372,372)).save(R+'/test-bilder/symbol.png')
