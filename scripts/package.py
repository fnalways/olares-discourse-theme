from pathlib import Path
import hashlib
import json
import tarfile
import zipfile

root = Path(__file__).resolve().parents[1]
version = json.loads((root / 'about.json').read_text())['theme_version']
out = root / 'dist'
out.mkdir(exist_ok=True)
install_files = [root / 'about.json', root / 'settings.yml']
for directory in ['common', 'javascripts', 'locales', 'assets']:
    install_files.extend(sorted(p for p in (root / directory).rglob('*') if p.is_file()))
archive_path = out / f'olares-community-{version}.tar.gz'
with tarfile.open(archive_path, 'w:gz') as archive:
    for file in install_files:
        archive.add(file, arcname=str(file.relative_to(root)))
with tarfile.open(archive_path) as archive:
    names = archive.getnames()
    assert {'about.json', 'settings.yml'}.issubset(names)
    assert not any(name.startswith('/') or '..' in name.split('/') for name in names)
    assert not any(name.startswith(('node_modules/', 'dist/', 'tests/', 'docs/', '.git/')) for name in names)
    assert 'assets/OFL.txt' in names

source_path = out / f'olares-discourse-theme-source-{version}.zip'
excluded = {'.git', 'node_modules', 'dist', '__pycache__', '.DS_Store'}
with zipfile.ZipFile(source_path, 'w', zipfile.ZIP_DEFLATED) as archive:
    for file in sorted(root.rglob('*')):
        relative = file.relative_to(root)
        if not file.is_file() or any(part in excluded for part in relative.parts):
            continue
        if file.name.startswith('.env') or file.suffix in {'.pem', '.key'}:
            continue
        archive.write(file, 'olares-discourse-theme/' + str(relative))
checksums = '\n'.join(f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}' for p in [archive_path, source_path]) + '\n'
(out / 'SHA256SUMS.txt').write_text(checksums)
print(f'Created and checked {archive_path.name}, {source_path.name}, SHA256SUMS.txt')
