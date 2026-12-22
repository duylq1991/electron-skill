"""Select an Electron workflow from observed evidence. Read-only, Python 3.9+."""
import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FILES = {
    "01": "01-idea", "02": "02-brief-spec", "03": "03-full-spec",
    "04": "04-ui-first", "05": "05-inheritance", "06": "06-feature",
    "07": "07-unit-and-fix",
}


def verify_unit(path, ident):
    if not path or not ident.strip():
        raise ValueError("Supply a non-empty unit ID and its active --manifest")
    data = json.loads(path.read_text(encoding="utf-8-sig"))
    rows = data.get("units") if isinstance(data, dict) else data
    if not isinstance(rows, list):
        raise ValueError("Expected a unit list or an object containing units")
    ids = set()
    for row in rows:
        if not isinstance(row, dict):
            raise ValueError("Expected unit objects")
        key = row.get("unit_id", row.get("id"))
        if (not isinstance(key, str) or not key.strip() or key in ids
                or row.get("id", key) != key):
            raise ValueError("Missing, duplicate or conflicting unit ID")
        ids.add(key)
    if ident not in ids:
        raise ValueError(f"Unknown unit: {ident}")


def classify(a):
    if a.unit is not None:
        verify_unit(a.manifest, a.unit)
        return "07A", "Requested unit exists in active manifest"
    if a.manifest:
        raise ValueError("--manifest requires a requested --unit")
    if a.small:
        return "07B", "Localized change or defect"
    if a.source:
        if a.reuse:
            return "05B", "Reuse platform for a different product"
        if a.takeover:
            return "05A", "Continue inherited product"
        if a.feature:
            return "06", "Extend an existing product"
        raise ValueError("Determine existing app intent: takeover, reuse, feature or small")
    if a.feature or a.takeover or a.reuse:
        raise ValueError("Locate existing application source before routing this request")
    if a.spec == "full":
        return "03", "Detailed business specification"
    if a.ui:
        return "04", "Design is the primary evidence"
    if a.spec == "brief":
        return "02", "Concrete requirements with missing details"
    if a.spec == "idea":
        return "01", "Product goal only"
    raise ValueError("Provide observed evidence, e.g. --spec idea for a product goal")


def route(a):
    branch, reason = classify(a)
    case = branch[:2]
    paths = [f"workflows/{FILES[case]}.md"]
    if a.spec in ("brief", "full") and case not in ("02", "03"):
        paths.append("references/requirements-analysis.md")
    if a.ui and case != "04":
        paths.append("references/ui-analysis.md")
    for path in paths:
        if not (ROOT / path).is_file():
            raise ValueError(f"Missing routing resource: {path}")
    return dict(case=case, branch=branch, reason=reason, workflow=paths[0],
                supplements=paths[1:], stop_after=a.goal, unit=a.unit)


class SetOnce(argparse.Action):
    def __call__(self, parser, namespace, values, option_string=None):
        if getattr(namespace, self.dest) is not None:
            parser.error(f"Repeated argument: {option_string}")
        setattr(namespace, self.dest, values)


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("--spec", action=SetOnce, choices=["idea", "brief", "full"])
    parser.add_argument("--ui", action="store_true")
    parser.add_argument("--source", action="store_true")
    intent = parser.add_mutually_exclusive_group()
    for flag in ("small", "takeover", "reuse", "feature"):
        intent.add_argument("--" + flag, action="store_true")
    intent.add_argument("--unit", action=SetOnce)
    parser.add_argument("--manifest", type=Path, action=SetOnce)
    parser.add_argument("--goal", action=SetOnce, choices=["analysis", "plan", "implementation"], required=True)
    try:
        result = route(parser.parse_args())
    except (ValueError, OSError) as exc:
        parser.error(str(exc))
    print(json.dumps(result, indent=2))


if __name__ == "__main__":
    main()
