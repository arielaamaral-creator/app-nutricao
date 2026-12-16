import re, json, sys
lines = open(sys.argv[1], encoding='utf-8').read().split('\n')
table = None
rows = []
pat = re.compile(r'^\s*(\d{7})\s+(.+?)\s{2,}(\d{1,2})\s+(.+?)\s{2,}([\d,]+|-)\s+([\d,]+|-)\s+([\d,]+|-)\s+([\d,]+|-)\s+([\d,]+|-)\s*$')
bad = 0
for i, l in enumerate(lines):
    m = re.search(r'Tabela (\d+) -', l)
    if m: table = int(m.group(1)); continue
    if table != 1: continue
    if re.match(r'^\s*\d{7}\s', l):
        mm = pat.match(l)
        if not mm: bad += 1; print('BAD', i, l[:160], file=sys.stderr); continue
        g = mm.groups()
        num = lambda s: None if s == '-' else float(s.replace(',', '.'))
        rows.append(dict(code=g[0], nome=g[1].strip(), prep=int(g[2]), prepDesc=g[3].strip(), kcal=num(g[4]), p=num(g[5]), f=num(g[6]), c=num(g[7]), fib=num(g[8])))
print(len(rows), 'bad', bad, file=sys.stderr)
json.dump(rows, open(sys.argv[2], 'w'), ensure_ascii=False)
