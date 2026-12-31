#!/usr/bin/env python3
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
errors=[]
for path in sorted((root/'data').glob('*.json')):
    try:
        records=json.loads(path.read_text(encoding='utf-8'))
        if not isinstance(records,list) or len(records)<100:
            errors.append(f'{path.name}: expected a list with >=100 records')
        else:
            print(f'{path.name}: {len(records)} records')
    except Exception as exc:
        errors.append(f'{path.name}: {exc}')
templates=json.loads((root/'data/mission_templates.json').read_text(encoding='utf-8'))
unique={x['template'] for x in templates}
if len(unique)!=1:
    errors.append(f'mission_templates.json: expected one sentence structure, found {len(unique)}')
if errors: raise SystemExit('\\n'.join(errors))
print('PASS: all catalogs have 100+ entries and exactly one mission sentence structure.')
