from PIL import Image,ImageDraw,ImageChops,ImageFilter
S=Image.new('RGB',(1330,860),(18,20,17))
for i,k in enumerate(['bell','cube']):
  im=Image.open(f'logo/{k}.png').convert('RGB').resize((1024,1024),Image.LANCZOS)
  hi=im.point(lambda v:max(0,int((v-150)*1.5)));gl=ImageChops.add(hi.filter(ImageFilter.GaussianBlur(18)),hi.filter(ImageFilter.GaussianBlur(60)),2.0);im=ImageChops.screen(im,gl.point(lambda v:int(v*.55)));im.save(f'logo/{k}-1024.png')
  for d,x,y in[(560,50+650*i,40),(150,50+650*i,650),(72,240+650*i,690)]:
    m=Image.new('L',(d*4,d*4));ImageDraw.Draw(m).ellipse((0,0,d*4,d*4),fill=255);S.paste(im.resize((d,d),Image.LANCZOS),(x,y),m.resize((d,d),Image.LANCZOS))
S.save('logo/sheet.png')
