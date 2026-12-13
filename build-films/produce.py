from PIL import Image, ImageFont, ImageDraw
from fontTools.ttLib import TTFont
import json, math, wave, os, subprocess as sp, textwrap
from pathlib import Path
os.chdir(Path(__file__).parent)
for font,dest in [('barlow-condensed-800-italic','head'),('dm-sans-400_900-normal','body')]:
    f=TTFont('../fonts/'+font+'.woff2')
    f.flavor=None
    f.save(dest+'.ttf')
def font(s,head=False):
    return ImageFont.truetype(('head' if head else 'body')+'.ttf',s)
small=font(22); body=font(27); label=font(36,True)
fps=12
for i,row in enumerate(json.loads(Path('script.json').read_text('utf-8-sig'))):
    frames=[];audio=bytearray()
    for j,chapter in enumerate(row[1:]):
        with wave.open(f'{i}-{j+1}.wav') as w:
            rate=w.getframerate()
            assert w.getnchannels()==1 and w.getsampwidth()==2
            audio.extend(w.readframes(w.getnframes()))
            audio.extend(bytes(int(rate*.32)*2))
            frames.append(round(len(audio)*fps/(rate*2)))
    with wave.open('sound.wav','wb') as w:
        w.setparams((1,2,rate,0,'NONE','NONE'));w.writeframes(audio)
    proc=sp.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r',str(fps),'-i','-','-i','sound.wav','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-threads','3','-crf','19','-c:a','aac','-movflags','+faststart',f'../films/{i+1:02}.mp4'],stdin=sp.PIPE)
    for j,chapter in enumerate(row[1:]):
        title,caption=chapter.split('|')
        bg=['#1645e9','#101722','#f3f1e8'][j]
        ink=['white','white','#101722'][j]
        accent=['#dcff42','#ff7549','#1846ec'][j]
        still=Image.new('RGB',(960,540),bg)
        d=ImageDraw.Draw(still)
        for xx in range(640,1040,16):
            for yy in range(84,350,16):
                r=1+int(3*math.sin(xx*.02+yy*.03)**2)
                d.ellipse((xx+yy%13,yy,xx+yy%13+r,yy+r),fill=['#4674ef','#28303c','#d2d2cb'][j])
        d.text((40,18),'EDGEWORK    /    '+str(i+1).zfill(2),font=label,fill=ink)
        d.text((915,38),row[0],font=body,fill=ink,anchor='rm')
        d.line((40,74,918,74),ink)
        d.text((42,95),['01    THE SETUP','02    WHAT CHANGES','03    THE TAKEAWAY'][j],font=small,fill=accent)
        d.rectangle((0,357,960,540),'#091123')
        d.multiline_text((40,380),'\n'.join(textwrap.wrap(caption,58)),fill='white',font=body,spacing=5)
        size=162
        while font(size,True).getlength(title.upper())>860:size-=4
        big=font(size,True)
        start=frames[j-1] if j else 0
        for frame in range(start,frames[j]):
            im=still.copy()
            d=ImageDraw.Draw(im)
            ease=1-(1-min(1,(frame-start+1)/7))**4
            d.text((37-190*(1-ease),233),title.upper(),font=big,fill=ink,anchor='lm')
            d.rectangle((40,332,40+830*(frame-start)/(frames[j]-start),339),accent)
            if frame-start<4:d.rectangle((960*ease,0,960,540),accent)
            proc.stdin.write(im.tobytes())
    proc.stdin.close()
    assert proc.wait()==0
    print(i+1,frames[-1]/fps,flush=True)
