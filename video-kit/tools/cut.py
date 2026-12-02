import json,subprocess,os,glob
from rembg import new_session, remove
from PIL import Image
CROP={"H":"crop=900:445:980:287","C":"crop=930:960:16:16"}
s=new_session("u2net_human_seg")
for sid,src,a,b in json.load(open("segs.json")):
    d=f"seg/{sid}"; os.makedirs(d,exist_ok=True)
    if not glob.glob(f"{d}/f_*.jpg"):
        subprocess.run(["ffmpeg","-v","error","-y","-ss",str(a),"-i",f"{src}.mp4","-t",str(b-a),"-r","30","-vf",CROP[src],"-q:v","2",f"{d}/f_%05d.jpg"],check=True)
    for f in sorted(glob.glob(f"{d}/f_*.jpg")):
        m=f.replace("/f_","/m_").replace(".jpg",".png")
        if os.path.exists(m): continue
        remove(Image.open(f),session=s,only_mask=True).save(m)
    print("done",sid,flush=True)
