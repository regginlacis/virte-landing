#!/bin/sh
# Usage: sh saite.sh  (puts the finished page in site/ on the public preview link)
# Old pictures stay there, so a page somebody has open does not lose them.
# Only the finished page goes there. The forms there send nothing and say so.
cd "$(dirname "$0")" || exit 1
R=regginlacis/virte-preview U=https://regginlacis.github.io/virte-preview/
T=$(mktemp -d) && git -c credential.helper= -c credential.helper="!gh auth git-credential" clone -q "https://github.com/$R.git" "$T" 2>/dev/null || exit 1
N=$(git config user.name) M=$(git config user.email)
(cd "$T" && git rm -rq --ignore-unmatch . ':!assets/img' ) ; cp -r site/. "$T/" && touch "$T/.nojekyll"
sed -i 's/^const preview = !online ||/const preview = true || !online ||/' "$T/assets/site.js"
grep -q 'preview = true' "$T/assets/site.js" && grep -q 'content="noindex"' "$T/index.html" || { echo "Not a safe preview, stopped"; exit 1; }
sed -i "s#</head>#<meta property=\"og:image\" content=\"${U}assets/img/kopsavilkums.jpg\"><meta property=\"og:image:width\" content=\"1200\"><meta property=\"og:image:height\" content=\"630\"><meta property=\"og:url\" content=\"$U\"></head>#" "$T/index.html"
cd "$T" && git config user.name "$N" && git config user.email "$M" && git config core.autocrlf false && git checkout -q -B main && git add -A
git commit -q -m "Update preview

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>" && git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q origin main && echo "sent to $U"
