import json
c=json.load(open('../../ogl_creatures.json'))
def fp(x):
  try: return eval(str(x.get('Challenge','0')).split(' ')[0])
  except: return 99
sel=[m for m in c if fp(m)<=4]
lots=[sel[i:i+20] for i in range(0,len(sel),20)]
for n,lot in enumerate(lots,1):
  with open(f'/tmp/lot{n:02d}.txt','w') as f:
    for m in lot:
      f.write(f"### {m['Name']}\n")
      for k in ('Traits','Actions','Reactions','LegendaryActions'):
        for t in m.get(k,[]):
          f.write(f"[{k[0]}] {t['Name']} :: {t['Content']}\n")
print(len(lots))
