#!/usr/bin/env bash
# Stop hook: continuous audit. When a project's prototype has changed since its last audit,
# Claude is asked to run /audit before it finishes, so problems show up while designing,
# not at the end. Turn it off with `audit.continuous: false` in design-system.config.yaml.

input="$(cat)"
# Never block twice in a row (prevents loops).
printf '%s' "$input" | grep -Eq '"stop_hook_active"[[:space:]]*:[[:space:]]*true' && exit 0

root="${CLAUDE_PROJECT_DIR:-.}"
config="$root/design-system.config.yaml"
[ -f "$config" ] || exit 0
grep -Eq '^[[:space:]]+continuous:[[:space:]]*false' "$config" && exit 0

projects_dir="$(grep -E '^  projects:' "$config" | head -1 | sed -E 's/^  projects:[[:space:]]*([^[:space:]#]+).*/\1/')"
projects_dir="${projects_dir:-projects}"
base="$(grep -E '^  base_branch:' "$config" | head -1 | sed -E 's/^  base_branch:[[:space:]]*([^[:space:]#]+).*/\1/')"
base="${base:-main}"
current_branch="$(git -C "$root" rev-parse --abbrev-ref HEAD 2>/dev/null)"

due=""
for f in "$root/$projects_dir"/*/project.md; do
  [ -f "$f" ] || continue
  case "$f" in */_templates/*) continue;; esac
  phase="$(grep -m1 -E '^phase:' "$f" | sed -E 's/^phase:[[:space:]]*([a-z-]+).*/\1/')"
  case "$phase" in exploration|refinement|delivery) ;; *) continue;; esac
  branch="$(grep -m1 -E '^branch:' "$f" | sed -E 's/^branch:[[:space:]]*"?([^"[:space:]#]*)"?.*/\1/')"
  sandbox="$(grep -m1 -E '^sandbox:' "$f" | sed -E 's/^sandbox:[[:space:]]*"?([^"[:space:]#]*)"?.*/\1/')"
  [ -n "$branch" ] || continue

  # Where does the prototype live? Its sandbox, or this checkout if we're on its branch.
  if [ -n "$sandbox" ] && [ -d "$root/$sandbox" ]; then dir="$root/$sandbox"
  elif [ "$current_branch" = "$branch" ]; then dir="$root"
  else continue; fi

  pdir="$(dirname "$f")"
  last_audit="$(ls -t "$pdir"/audits/*.md 2>/dev/null | head -1)"

  changed="$( { git -C "$dir" diff --name-only "$base"...HEAD 2>/dev/null; git -C "$dir" diff --name-only 2>/dev/null; git -C "$dir" ls-files --others --exclude-standard 2>/dev/null; } | sort -u | grep -v "^$projects_dir/" )"
  [ -n "$changed" ] || continue

  if [ -z "$last_audit" ]; then due="${due} $(basename "$pdir")"; continue; fi
  while IFS= read -r file; do
    [ -f "$dir/$file" ] && [ "$dir/$file" -nt "$last_audit" ] && { due="${due} $(basename "$pdir")"; break; }
  done <<< "$changed"
done

if [ -n "$due" ]; then
  echo "{\"decision\": \"block\", \"reason\": \"The prototype changed since its last audit for:${due}. Run the audit skill on it now (automatic mode: no offers, just the verdict and report path), then finish.\"}"
fi
exit 0
