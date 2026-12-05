"""Read-only structural check for lightweight Electron delivery manifests."""
import argparse
import fnmatch
import json
from pathlib import Path, PurePosixPath


def audit(data, root):
    units = data if isinstance(data, list) else data.get('units') if isinstance(data, dict) else None
    errors, warnings = [], []
    if not isinstance(units, list):
        return {'ok': False, 'units': 0, 'errors': ['Expected a list or an object containing units.'], 'warnings': []}
    lookup = {}
    dependencies = {}
    def paths(unit, keys):
        value = next((unit[k] for k in keys if k in unit), [])
        if not isinstance(value, list) or any(not isinstance(x, str) for x in value):
            errors.append(f'{unit.get("unit_id", unit.get("id"))}: {keys[0]} must be a string list')
            return []
        result = []
        for item in value:
            normalized = item.replace('\\', '/')
            if not normalized or PurePosixPath(normalized).is_absolute() or '..' in normalized.split('/') or ':' in normalized:
                errors.append(f'Unsafe project-relative path: {item}')
            else:
                result.append(normalized.removeprefix('./'))
        return result
    for unit in units:
        if not isinstance(unit, dict):
            errors.append('Every unit must be an object')
            continue
        ident = unit.get('unit_id', unit.get('id'))
        if not isinstance(ident, str) or not ident.strip():
            errors.append('Missing string unit ID')
            continue
        if ident in lookup:
            errors.append(f'Duplicate unit: {ident}')
        lookup[ident] = unit
        deps = unit.get('dependsOn', unit.get('dependencies', []))
        if not isinstance(deps, list) or any(not isinstance(d, str) for d in deps):
            errors.append(f'{ident}: dependencies must be a string list')
            deps = []
        dependencies[ident] = deps
        allowed = paths(unit, ['filesEdit', 'filesAllowed'])
        forbidden = paths(unit, ['filesForbid', 'filesForbidden'])
        for file in allowed:
            for pattern in forbidden:
                if file == pattern or file.startswith(pattern.rstrip('/') + '/') or fnmatch.fnmatchcase(file, pattern):
                    errors.append(f'{ident}: allowed path {file} is forbidden by {pattern}')
            if not any(c in file for c in '*?[') and not (root / file).exists():
                warnings.append(f'{ident}: allowed file not yet present: {file}')
        for role in paths(unit, ['roles']):
            if not (root / role).is_file():
                errors.append(f'{ident}: role file does not exist: {role}')
    color = {}
    def visit(ident, trail):
        if color.get(ident) == 1:
            errors.append('Dependency cycle: ' + ' -> '.join(trail + [ident]))
            return
        if color.get(ident) == 2:
            return
        color[ident] = 1
        for dep in dependencies.get(ident, []):
            if dep not in lookup:
                errors.append(f'{ident}: unknown dependency {dep}')
            else:
                visit(dep, trail + [ident])
        color[ident] = 2
    for ident in lookup:
        visit(ident, [])
    return {'ok': not errors, 'units': len(lookup), 'errors': errors, 'warnings': warnings}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('manifest', type=Path)
    parser.add_argument('--root', type=Path, default=Path.cwd())
    args = parser.parse_args()
    try:
        report = audit(json.loads(args.manifest.read_text(encoding='utf-8-sig')), args.root.resolve())
    except (OSError, ValueError, RecursionError) as error:
        report = {'ok': False, 'errors': [str(error)], 'warnings': []}
    print(json.dumps(report, ensure_ascii=False, indent=2))
    raise SystemExit(0 if report['ok'] else 1)
