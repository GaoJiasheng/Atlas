#!/bin/zsh
# Codex repaints pencil drawings in full colour (docs/94): same object, same pose, so the pencil sticker can turn into
# the coloured one. Subjects and colours: repaint-notes.tsv; style: repaint-style.txt.
#
#   scripts/play/repaint.sh <out folder> [slug ...]     # no slugs: every line; images that exist are kept
#
# Look at every image, then: python3 scripts/play/art.py <out folder>
set -u
zmodload zsh/parameter
HERE=${0:A:h}; ROOT=$HERE/../..; OUT=${1:A}; shift
repaint() {
  local dir=$OUT/$1
  [[ -f $dir/colour.png ]] && return
  mkdir -p $dir
  sips -s format png $ROOT/public/illustrations/$1@2x.webp --out $dir/pencil.png >/dev/null
  codex exec --skip-git-repo-check --sandbox workspace-write -c model_reasoning_effort=low -C $dir -i $dir/pencil.png -- "$(<$HERE/repaint-style.txt)

COLOURS AND SUBJECT: $2

Generate it once, look at the result, and if the background is not transparent, a part is missing or the pose changed, generate again (at most 3 times). Save the best one as colour.png in the current directory. Do not draw it with code and do not tint the pencil drawing. Change no other file. Reply with one line." </dev/null >$dir/run.log 2>&1
  [[ -f $dir/colour.png ]] && echo "$1 ok" || echo "$1 FAILED"
}
while IFS=$'\t' read -r slug note; do
  (( $# )) && [[ ${@[(Ie)$slug]} -eq 0 ]] && continue
  # Eight at a time: more and the connections to Codex start to fail.
  while (( ${#jobstates} >= 8 )); do sleep 1; done
  repaint "$slug" "$note" &
done < $HERE/repaint-notes.tsv
wait
