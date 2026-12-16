import json, sys, re, unicodedata
taco = json.load(open(sys.argv[1]))
pof = json.load(open(sys.argv[2]))
out = sys.argv[3]
def norm(s):
    s = unicodedata.normalize('NFD', s); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9 ]', ' ', s.lower()).split()
def num(v):
    try: return float(v)
    except: return 0.0
r1 = lambda v: round(v or 0, 1)
FEM_END = ('a', 'ã', 'á')
def prep_txt(nome, d):
    d = d.strip()
    fem = nome.split()[0].lower().endswith(FEM_END) or nome.lower().startswith(('carne', 'galinha', 'linguiça'))
    if '(a)' in d:
        base = d.replace('(a)', '')
        parts = base.split('/')
        w = parts[0]
        if fem and w.endswith('o'): w = w[:-1] + 'a'
        d = w + ('/' + '/'.join(parts[1:]) if len(parts) > 1 else '')
    return d[0].lower() + d[1:]
items = []
# POF: agrupa preparos iguais do mesmo alimento
groups = {}
for x in pof:
    if x['kcal'] is None: continue
    key = (x['nome'], round(x['kcal'], 1), round(x['p'] or 0, 1), round(x['c'] or 0, 1), round(x['f'] or 0, 1))
    groups.setdefault(key, []).append(x)
for key, xs in groups.items():
    x = xs[0]
    preps = [prep_txt(x['nome'], y['prepDesc']) for y in xs if y['prep'] != 99]
    has99 = any(y['prep'] == 99 for y in xs)
    nome = x['nome']
    if preps and not has99:
        nome = nome + ', ' + ' / '.join(preps[:4]) + (' …' if len(preps) > 4 else '')
    elif preps and has99 and len(preps) <= 3:
        nome = nome + ' (' + ', '.join(preps) + ')'
    pid = 'i' + x['code'] + '_' + str(min(y['prep'] for y in xs))
    kw = ' '.join(sorted(set(w for p in preps for w in re.split(r'[ /]+', p) if len(w) > 2 and w not in nome.lower())))
    items.append([pid, nome, '', r1(x['kcal']), r1(x['p']), r1(x['c']), r1(x['f']), r1(x['fib'])] + ([kw] if kw else []))
seen = {}
for it in items:
    seen.setdefault(' '.join(norm(it[1])), []).append(it)
CAT = {'Cereais e derivados': 'cereal', 'Verduras, hortaliças e derivados': 'verdura', 'Frutas e derivados': 'fruta', 'Gorduras e óleos': 'gordura', 'Pescados e frutos do mar': 'peixe', 'Carnes e derivados': 'carne', 'Leite e derivados': 'leite', 'Bebidas (alcoólicas e não alcoólicas)': 'bebida', 'Ovos e derivados': 'ovo', 'Produtos açucarados': 'doce', 'Miscelâneas': 'misc', 'Outros alimentos industrializados': 'industr', 'Alimentos preparados': 'preparado', 'Leguminosas e derivados': 'leguminosa', 'Nozes e sementes': 'nozes'}
dropped = 0
for t in taco:
    kcal = num(t['energy_kcal'])
    if not kcal and not num(t['protein_g']): pass
    nome = t['description'].strip()
    n = ' '.join(norm(nome))
    dup = [it for it in seen.get(n, []) if abs(it[3] - kcal) <= max(2, kcal * 0.03)]
    if dup:
        for it in dup: it[2] = CAT.get(t['category'], '')
        dropped += 1; continue
    items.append(['t' + str(t['id']), nome, CAT.get(t['category'], ''), r1(kcal), r1(num(t['protein_g'])), r1(num(t['carbohydrate_g'])), r1(num(t['lipid_g'])), r1(num(t['fiber_g']))])
ZERO = re.compile(r'(água|agua|chá|cha |café|cafe|diet|zero|light|adoçante|sal|tempero|vinagre)', re.I)
items = [it for it in items if it[3] > 0 or ZERO.search(it[1])]
print(len(items), 'taco dup dropped', dropped, file=sys.stderr)
json.dump(items, open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
