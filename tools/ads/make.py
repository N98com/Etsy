import json, subprocess, os
A='/home/claude/etsy/shopify/assets/'
FONTS=f"""
@font-face{{font-family:C;font-weight:300;src:url({A}n98f-cormorant-garamond-latin-300-normal.woff2)}}
@font-face{{font-family:C;font-weight:400;src:url({A}n98f-cormorant-garamond-latin-400-normal.woff2)}}
@font-face{{font-family:C;font-weight:400;font-style:italic;src:url({A}n98f-cormorant-garamond-latin-400-italic.woff2)}}
@font-face{{font-family:C;font-weight:300;font-style:italic;src:url({A}n98f-cormorant-garamond-latin-ext-300-italic.woff2)}}
@font-face{{font-family:H;font-weight:500;src:url({A}n98f-hanken-grotesk-latin-500-normal.woff2)}}
@font-face{{font-family:M;font-weight:400;src:url({A}n98f-ibm-plex-mono-latin-400-normal.woff2)}}
*{{margin:0;padding:0;box-sizing:border-box}} body{{width:1080px;overflow:hidden}}
"""
ads=[]
# pillar 1: clean template, one city, one palette per version
P1=[('navy','Old Navy','#34507c','#56739f','#f4efe4','#e9c46a'),
    ('terracotta-sun','Terracotta Sun','#f0dcc7','#fbeee2','#a3461f','#7a4226'),
    ('forest-brass','Forest Brass','#3d5a46','#5a7b62','#f3ecda','#d9b872'),
    ('bordeaux','Bordeaux Gold','#6c1e2d','#93344a','#f5e3bd','#e6c98a')]
for key,name,bg,glow,head,acc in P1:
    for H in (1350,1920):
        tall=H==1920
        top=290 if tall else 88
        fh=830 if tall else 760
        fw=round(fh*0.714)
        html=f"""<html><head><style>{FONTS}
body{{height:{H}px;background:radial-gradient(ellipse 70% 45% at 50% {58 if tall else 60}%, {glow} 0%, {bg} 70%);font-family:H;color:{head};text-align:center;position:relative}}
.k{{position:absolute;left:0;right:0;top:{top}px;font-family:M;font-size:22px;letter-spacing:.34em;color:{acc}}}
h1{{position:absolute;left:0;right:0;top:{top+30}px;font-family:C;font-weight:300;font-size:{150 if len(name)<12 else 134}px;line-height:1;letter-spacing:-.01em}}
.f{{position:absolute;left:50%;top:{top+215}px;width:{fw}px;height:{fh}px;transform:translateX(-50%);background:#141210;padding:14px;box-shadow:0 38px 70px rgba(0,0,0,.38),0 8px 18px rgba(0,0,0,.25)}}
.f img{{width:100%;height:100%;object-fit:cover;display:block;box-shadow:inset 0 0 0 1px rgba(255,255,255,.06)}}
.s{{position:absolute;left:0;right:0;top:{top+215+fh+38}px;font-size:27px;opacity:.92}}
.b{{position:absolute;left:0;right:0;top:{top+215+fh+88}px;display:flex;justify-content:center;align-items:baseline;gap:22px}}
.w{{font-family:C;font-size:40px;font-weight:400}} .w span{{font-family:M;font-size:16px;letter-spacing:.34em;margin-left:10px}}
.p{{font-family:M;font-size:17px;letter-spacing:.2em;color:{acc}}}
</style></head><body>
<div class=k>YOUR CITY, IN</div><h1>{name}</h1>
<div class=f><img src="/tmp/shelf/shelf-ams-{key}.jpg"></div>
<div class=s>Any city, street or coastline. Printed and framed.</div>
<div class=b><div class=w>N°98<span>MAPS</span></div><div class=p>FROM €35 · FREE SHIPPING EU &amp; US</div></div>
</body></html>"""
        ads.append((f"p1-{key}-{'9x16' if tall else '4x5'}",H,html))
# pillar 2: room with a very large headline
P2=[('greige','The street where','it all began.','#f3ece2'),
    ('wine','Where we','first met.','#2c211c'),
    ('walnut','The place you','call home.','#f3ece2'),
    ('sage','Where you','grew up.','#f1ecdf')]
for key,l1,l2,col in P2:
    for H in (1350,1920):
        tall=H==1920
        top=250 if tall else 58
        sub_dark = col.startswith('#2')
        html=f"""<html><head><style>{FONTS}
body{{height:{H}px;background:url(/home/claude/ads/bg-{key}-{H}.png) top left/1080px {H}px no-repeat;color:{col};font-family:H;position:relative}}
h1{{position:absolute;left:64px;right:40px;top:{top}px;font-family:C;font-weight:300;font-size:{118 if tall else 112}px;line-height:.98;letter-spacing:-.015em;text-shadow:0 2px 24px rgba(0,0,0,{0 if sub_dark else .18})}}
h1 i{{font-weight:300}}
.s{{position:absolute;left:66px;top:{top+(268 if tall else 262)}px;font-size:{28 if tall else 26}px;opacity:.9}}
.w{{position:absolute;left:66px;top:{top+(312 if tall else 306)}px;font-family:C;font-size:38px}} .w span{{font-family:M;font-size:15px;letter-spacing:.34em;margin-left:10px}}
</style></head><body>
<h1>{l1}<br><i>{l2}</i></h1>
<div class=s>Any place on earth, drawn in your colours.</div>
<div class=w>N°98<span>MAPS</span></div>
</body></html>"""
        ads.append((f"p2-{key}-{'9x16' if tall else '4x5'}",H,html))
os.makedirs('html',exist_ok=True); os.makedirs('out',exist_ok=True)
for n,H,h in ads: open(f'html/{n}.html','w').write(h)
json.dump([[n,H] for n,H,_ in ads],open('list.json','w'))
