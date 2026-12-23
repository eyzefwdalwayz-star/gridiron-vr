# Collects every line the players can say from js/game.js into lc.json
import re,json,sys
s=open(sys.argv[1],encoding='utf-8').read()
def part(a,b):i=s.index(a);return s[i:s.index(b,i)]
txt=part('const FUNL={','};')+part('const FUNM={','}};')+part('const FOEL={','};')+part('SPATL=[','];')+part('const FUNDL={','};')+part('function funHuddle(){','// the quarterback snaps it once')
L=[]
for x in re.findall(r"'([^'\n]*)'",txt):
    if x not in L and re.search(r'[a-z].*[.!?]$',x) and '${' not in x:L.append(x)
fix={'Hm.':'Hmm.','Come ON!':'Come on!'}
qb=[['Set!','set'],['Hut!','hut'],['Hut hut!','huthut'],['Blue eighty!','blue'],['Red eighteen!','red']]
G=[['c',{'am_michael':1},1.12]]
json.dump([[n,m,sp,[[fix.get(x,x),x] for x in L]+qb] for n,m,sp in G],open('lc.json','w'),ensure_ascii=False)
print(len(L),sum(map(len,L)));print(L[-45:])
