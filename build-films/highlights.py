from PIL import Image,ImageDraw,ImageFont
import json,math,wave,os,subprocess as sp,textwrap
from pathlib import Path
os.chdir(Path(__file__).parent)
stories=json.loads(Path('calls.json').read_text())
deck=json.loads(Path('plays.json').read_text())
fps=8
head=ImageFont.truetype('head.ttf',40)
body=ImageFont.truetype('body.ttf',26)
tag=ImageFont.truetype('body.ttf',22)
for i,ex in enumerate(deck):
    audio=bytearray()
    stops=[0]
    for j in range(3):
        with wave.open(f'c{i}-{j+1}.wav') as w:
            rate=w.getframerate()
            audio.extend(w.readframes(w.getnframes()))
            audio.extend(bytes(int(.3*rate)*2))
            stops.append(round(len(audio)*fps/(2*rate)))
    with wave.open('voice.wav','wb') as w:
        w.setparams((1,2,rate,0,'NONE','NONE'));w.writeframes(audio)
    proc=sp.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s','960x540','-r',str(fps),'-i','-','-i','voice.wav','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-threads','3','-crf','19','-c:a','aac','-movflags','+faststart',f'../films/play-{i}.mp4'],stdin=sp.PIPE)
    bars=ex['bars']
    top=max(row[2] for row in bars)
    bottom=min(row[3] for row in bars)
    step=740/len(bars)
    def y(p):return int(90+245*(top-p)/(top-bottom))
    def x(idx):return int(40+(idx+.5)*step)
    for j in range(3):
        title,caption=stories[i][j+1].split('|')
        bg=Image.new('RGB',(960,540),'#103ac6')
        d=ImageDraw.Draw(bg)
        d.rectangle((0,371,960,540),'#091123')
        d.multiline_text((32,393),'\n'.join(textwrap.wrap(caption,60)),font=body,fill='white',spacing=6)
        d.text((32,10),ex['symbol']+'   /   5 MIN',fill='white',font=head)
        d.text((925,10),'0'+str(j+1)+'   /   '+title.upper(),fill='#dfff48',font=head,anchor='ra')
        for z in range(76,360,45):d.line((36,z,785,z),'#345ada')
        for k,(_,o,h,l,c) in enumerate(bars):
            if j==0 and k==len(bars)-1:continue
            color=('#dfff48' if c>=o else 'white') if k>=len(bars)-11 else '#7395ed'
            d.line((x(k),y(h),x(k),y(l)),color,3)
            d.rectangle((x(k)-step*.25,y(max(o,c)),x(k)+step*.25,y(min(o,c))+1),color)
        for u in range(36,785,14):d.line((u,y(ex['level']),u+8,y(ex['level'])),'#ffd25b',3)
        target=[ex['level'],bars[-1][2 if ex['upper'] else 3],bars[-1][4]][j]
        center=x(len(bars)-1) if j else x(max(n for n,b in enumerate(bars[:-1]) if b[2 if ex['upper'] else 3]==target))
        d.text((928,y(target)),f'{target:,.2f}',font=tag,fill='#ffe3a0',anchor='rm')
        for frame in range(stops[j],stops[j+1]):
            im=bg.copy();d=ImageDraw.Draw(im)
            r=16+round(math.sin(frame*.6)*3)
            d.ellipse((center-r,y(target)-r,center+r,y(target)+r),outline='#ff9963',width=5)
            d.rectangle((0,535,960*frame/stops[-1],540),'#dcff42')
            proc.stdin.write(im.tobytes())
    proc.stdin.close()
    assert proc.wait()==0
    print(i,flush=True)
