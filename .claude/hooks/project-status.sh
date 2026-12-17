#!/usr/bin/env bash
# SessionStart hook: tells Claude which design projects are active, so the PM can pick them up
# without anyone having to remember where things were. Output goes into Claude's context.

root="${CLAUDE_PROJECT_DIR:-.}"
projects_dir="$(grep -E '^  projects:' "$root/design-system.config.yaml" 2>/dev/null | head -1 | sed -E 's/^  projects:[[:space:]]*([^[:space:]#]+).*/\1/')"
projects_dir="${projects_dir:-projects}"
[ -d "$root/$projects_dir" ] || exit 0

lines=""
for f in "$root/$projects_dir"/*/project.md; do
  [ -f "$f" ] || continue
  case "$f" in */_templates/*) continue;; esac
  phase="$(grep -m1 -E '^phase:' "$f" | sed -E 's/^phase:[[:space:]]*([a-z-]+).*/\1/')"
  [ "$phase" = "done" ] && continue
  slug="$(basename "$(dirname "$f")")"
  waiting="$(awk '/^## Waiting on/{flag=1;next} /^## /{flag=0} flag && NF{print; exit}' "$f")"
  lines="${lines}- ${slug}: phase ${phase:-unknown}. Waiting on: ${waiting:-unknown}"$'\n'
done

if [ -n "$lines" ]; then
  echo "Active design projects:"
  printf '%s' "$lines"
  echo "If the user's message is about one of these, or they ask what's next, use the pm skill to continue it from its project.md."
fi
exit 0
