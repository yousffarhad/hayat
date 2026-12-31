#!/usr/bin/env python3
"""Writes update.txt next to the pages. The version is the commit time, so the APK and the website agree."""
import hashlib, pathlib, subprocess, sys

NATIVE = 18  # raise when the pages need something new from the Java code
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'app/src/main/assets')
version = subprocess.check_output(['git', 'log', '-1', '--format=%ct'], text=True).strip()
lines = [f'version {version}', f'native {NATIVE}']
lines += [f'{hashlib.sha256(f.read_bytes()).hexdigest()} {f.name}'
          for f in sorted(root.iterdir()) if f.is_file() and f.name != 'update.txt']
(root / 'update.txt').write_text('\n'.join(lines) + '\n')
