#!/usr/bin/env bash
# The whole levels job. The workflow file only calls this, so every later change is made here.
# From the workflow: SMALL (true or false), CONTACT (may be empty), DATE and TREE (which dumps; empty: the ones named below), GH_TOKEN and GITHUB_REPOSITORY for the last step.
# The result goes to a branch of its own, "levels", as one commit without a past. No other branch is ever written.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"; repo="$(dirname "$here")"; tmp="${RUNNER_TEMP:-$(mktemp -d)}"; token="${GH_TOKEN:-}"; unset GH_TOKEN
date="${DATE:-20261201}"; tree="${TREE:-20261205}"; small=(); branch=levels
if [ "${SMALL:-true}" != false ]; then small=(--small); branch=levels-small; fi
[[ "$date" =~ ^[0-9]{8}$ && "$tree" =~ ^[0-9]{8}$ ]] || { echo "a date is eight digits" >&2; exit 1; }
export PYTHONDONTWRITEBYTECODE=1

python3 --version; free -g 2>/dev/null || true; df -h "$tmp" | tail -1
python3 -W ignore "$here/test_levels.py"
python3 "$here/levels.py" --repo "$repo" --work "$tmp/levels-work" --out "$tmp/wiki-levels" --date "$date" --tree "$tree" ${small[@]+"${small[@]}"}
rm -rf "$tmp/levels-work"

# What leaves: only the packs, the index and the facts, and not if they are too big for the site (GitHub Pages: 1 GB in all) or name anything private.
cd "$tmp/wiki-levels"; ls -l; mb=$(( $(cat ./* | wc -c) / 1000000 )); echo "$mb MB"
[ "$mb" -le 350 ] || { echo "over 350 MB: nothing sent" >&2; exit 1; }
for f in *; do [[ "$f" =~ ^(index\.json|about\.json|(levels|names)\.[a-z]+[0-9]?-[0-9a-f]{12}\.bin)$ ]] || { echo "unexpected file $f: nothing sent" >&2; exit 1; }; done
if [ -z "$token" ] || [ -z "${GITHUB_REPOSITORY:-}" ]; then echo "no token: the result stays in $tmp/wiki-levels"; exit 0; fi

out="$tmp/levels-branch"; rm -rf "$out"; mkdir -p "$out/wiki-levels"; mv ./* "$out/wiki-levels/"; cd "$out"
git init -q; git checkout -q --orphan "$branch"; git add -A
git -c user.name="github-actions[bot]" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "Levels from Wikipedia's categories of $date"
[ "$(git ls-files | grep -vc '^wiki-levels/' || true)" = 0 ] || { echo "something else got in: nothing sent" >&2; exit 1; }
case "$branch" in levels|levels-small) ;; *) echo "refusing to write $branch" >&2; exit 1;; esac
git -c credential.helper= -c "http.https://github.com/.extraheader=AUTHORIZATION: basic $(printf 'x-access-token:%s' "$token" | base64 | tr -d '\n')" push -q --force "https://github.com/$GITHUB_REPOSITORY.git" "HEAD:refs/heads/$branch"
echo "sent to the branch $branch: $mb MB"
