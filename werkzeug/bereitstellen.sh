#!/bin/bash
# Legt Dateien unter Releases ab und tauscht dabei nur diese aus, damit der Link nie ins Leere zeigt. Aufruf: bereitstellen.sh <marke> <dateien>
set -euo pipefail
M=$1; shift
gh release view "$M" > /dev/null 2>&1 || gh release create "$M" --prerelease --title "$M" --notes "spiel.apk auf dem Handy oder dem AYN Thor antippen und installieren." || gh release view "$M" > /dev/null
D=(); for f in "$@"; do [ -s "$f" ] && D+=("$f"); done # leere Dateien nimmt GitHub nicht an
[ ${#D[@]} -gt 0 ] || { echo "Nichts abzulegen"; exit 0; }
gh release upload "$M" "${D[@]}" --clobber
