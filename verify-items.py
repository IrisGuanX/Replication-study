"""Verify the paired banks with independent arithmetic and token checks."""
import json
import subprocess
from fractions import Fraction
from pathlib import Path

source = '\n'.join(Path(f).read_text() for f in ['arithmetic-items.js','reconstruction-items.js'])
banks = json.loads(subprocess.check_output(['node','-e',source+'\nconsole.log(JSON.stringify([arithmeticItems,reconstructionItems]))']))
assert len(banks[0]) == len(banks[1]) == 27
from collections import Counter
for bank in banks:
    assert len({item['id'] for item in bank}) == 27
    counts = Counter((item['cue'], next(i for i, token in enumerate(item['expression'].split()) if token in ('×', '÷'))) for item in bank)
    assert counts == {(cue, k): 3 for cue in ('none', 'low', 'high') for k in (1, 3, 5)}
seen = set()
for a,b in zip(*banks):
    assert a['id'] == b['source_id'] and a['cue'] == b['cue']
    x,y = (v['expression'].split() for v in (a,b))
    assert x[1::2] == y[1::2] and all(i != j for i,j in zip(x[::2], y[::2]))
    for item,t in [(a,x),(b,y)]:
        assert len(t)==7 and item['expression'] not in seen
        seen.add(item['expression'])
        k, = [i for i in (1,3,5) if t[i] in ('×','÷')]
        left,right = map(int,(t[k-1],t[k+1]))
        t[k-1:k+2] = [left*right if t[k]=='×' else Fraction(left,right)]
        value = Fraction(t[0])
        for i in [1,3]:
            value += {'+':1,'−':-1}[t[i]] * Fraction(t[i+1])
        assert value == item['answer'], item
print('27 aligned pairs and 54 distinct expressions verified.')
