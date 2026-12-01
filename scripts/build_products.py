"""
Rebuilds src/data/products.generated.ts from the Athel Master Product List spreadsheet.

Run from the project folder:
    python3 scripts/build_products.py "path/to/Athel Pharmaceuticals - Master Product List.xlsx"

Needs:  pip install openpyxl
The spreadsheet is the source of truth. This script copies values; it never invents any.
"""
import json, re, sys
import openpyxl

SRC = sys.argv[1]
# spreadsheet "Product" name -> (name shown on the site, slug used in addresses and image file names, portfolio group)
META = {
    'Andronorm': ('AndroNorm', 'andronorm', 'women'), 'Athcort 6': ('Athcort-6', 'athcort-6', 'pain'),
    'Athflox': ('Athflox', 'athflox', 'antiinfective'), 'Athflox OZ': ('Athflox-OZ', 'athflox-oz', 'antiinfective'),
    'Athrab DSR': ('Athrab-DSR', 'athrab-dsr', 'gastro'), 'Athspas': ('Athspas', 'athspas', 'pain'),
    'Biletune': ('BileTune', 'biletune', 'gastro'), 'Bnine': ('Bnine', 'bnine', 'nutrition'),
    'Calcithel': ('Calcithel', 'calcithel', 'nutrition'), 'Clog 500': ('Clog 500', 'clog-500', 'women'),
    'Clog MF': ('Clog-MF', 'clog-mf', 'women'), 'Doxithel LB': ('Doxithel-LB', 'doxithel-lb', 'antiinfective'),
    'Elpra': ('Elpra', 'elpra', 'allergy'), 'Elpra M': ('Elpra-M', 'elpra-m', 'allergy'),
    'Ferronorm LF': ('FerroNorm-LF', 'ferronorm-lf', 'haematinic'), 'Glarose': ('GlaRose', 'glarose', 'nutrition'),
    'Grovel': ('Grovel', 'grovel', 'nutrition'), 'Laxona': ('Laxona', 'laxona', 'gastro'),
    'LCQ-10': ('LCQ-10', 'lcq-10', 'nutrition'), 'Letrothel': ('Letrothel', 'letrothel', 'women'),
    'Nutriment powder': ('Nutriment', 'nutriment', 'nutrition'), 'Rejig XT Syp': ('Rejig-XT Suspension', 'rejig-xt-syrup', 'haematinic'),
    'Rejig XT Tablet': ('Rejig-XT Tablets', 'rejig-xt-tablets', 'haematinic'), 'SRD 50': ('SRD-50', 'srd-50', 'pain'),
    'Trine': ('Trine', 'trine', 'pain'), 'Trine D': ('Trine-D', 'trine-d', 'pain'),
}
# nutrition-facts lines (energy, macros) are shown on the product page but are not "salts" in the Explorer
MACROS = {'Energy', 'Carbohydrate', 'Protein', 'Saturated Fatty Acid', 'Poly Saturated Fatty Acid', 'Monosaturated Fatty Acid', 'Trans Fatty Acid'}
# two spellings of the same thing on different packs -> one node in the Explorer
ALIAS = {'DHA (Docosahexaenoic Acid)': 'Docosahexaenoic Acid (DHA)', 'Lactic Acid Bacillus (Lactobacillus sporogenes)': 'Lactic Acid Bacillus', 'Omega-3 Fatty Acid Contains': 'Omega-3 Fatty Acid'}

def clean(printed: str) -> str:
    """Name used to link products that share a salt: the printed name without pharmacopoeia marks and 'Eq. to' notes."""
    s = printed
    s = re.sub(r'\s*\((as |Eq\.|\d)[^)]*\)', '', s)                 # (as enteric coated pellets), (Eq. to ...), (20000 units ...)
    s = re.sub(r'\s+Eq\.\s?to .*$', '', s, flags=re.I)                # "... Eq. to Elemental Magnesium"
    s = re.sub(r'\s+(I\.?P\.?|B\.?P\.?|U\.?S\.?P\.?|JPC)(?=\s|$)', '', s)  # IP, I.P., BP, USP, JPC
    s = re.sub(r'\s+\d+%$', '', s)                                    # "Lycopene 6%"
    s = re.sub(r'\s+', ' ', s).strip()
    return ALIAS.get(s, s)

def form_group(f: str) -> str:
    f = f.lower()
    return 'Capsule' if 'capsule' in f else 'Suspension' if 'suspension' in f or 'syrup' in f else 'Powder' if 'powder' in f else 'Tablet'

wb = openpyxl.load_workbook(SRC, data_only=False)
ws, comp = wb['Master Product List'], wb['Components']
H = {c.value: i for i, c in enumerate(ws[4])}
parts = {}
for r in comp.iter_rows(min_row=5, values_only=True):
    if r[1]:
        printed = str(r[4]).strip()
        name = clean(printed)
        item = {'name': name, 'printed': printed, 'strength': str(r[5]).strip()}
        if name in MACROS: item['macro'] = True
        parts.setdefault(r[1], []).append(item)

out = []
for row in ws.iter_rows(min_row=5, values_only=True):
    key = row[H['Product']]
    if not key: continue
    name, slug, cat = META[key]
    g = lambda h: (str(row[H[h]]).strip() if row[H[h]] not in (None, '') else None)
    cls = g('Category') or ''
    p = {
        'id': slug, 'name': name, 'slug': slug, 'category': cat,
        'brand': g('Brand Name (as printed)'), 'form': g('Dosage Form'), 'formGroup': form_group(g('Dosage Form')),
        'packSize': g('Pack Size'), 'mrp': float(row[H['MRP (₹, incl. GST)']]) if row[H['MRP (₹, incl. GST)']] is not None else None, 'mrpPer': g('MRP Per'),
        'composition': g('Salt / Composition'), 'ingredients': parts[key],
        # "inferred" in the sheet means it is not printed on the pack, so the site does not state it
        'regClass': None if 'inferred' in cls else ('Prescription (Rx)' if cls.startswith('Rx') else 'Nutraceutical' if cls.startswith('Nutra') else None),
        'regLabel': None if 'inferred' in cls else cls or None,
        'storage': g('Storage'), 'marketedBy': g('Marketed By'),
    }
    out.append({k: v for k, v in p.items() if v is not None})

out.sort(key=lambda p: p['name'].lower())
body = json.dumps(out, ensure_ascii=False, indent=2)
open('src/data/products.generated.ts', 'w', encoding='utf-8').write(
    "// GENERATED by scripts/build_products.py from the Athel Master Product List. Edit the spreadsheet, then re-run the script.\n"
    "// (You can also edit this file by hand; the next run of the script will overwrite it.)\n"
    "import type { RawProduct } from './products'\n\nexport const RAW_PRODUCTS: RawProduct[] = " + body + "\n")
print(len(out), 'products;', sum(len(p['ingredients']) for p in out), 'component lines')
names = sorted({i['name'] for p in out for i in p['ingredients'] if not i.get('macro')})
print(len(names), 'distinct salts/ingredients'); print(names)
