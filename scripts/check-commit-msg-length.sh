#!/usr/bin/env bash
set -euo pipefail

file="${1:-}"
if [[ -z "$file" || ! -f "$file" ]]; then
  echo "commit-msg: missing commit message file" >&2
  exit 1
fi

max_chars=72
first_line="$(grep -v '^[[:space:]]*#' "$file" | head -n 1)"

if [[ -z "$first_line" ]]; then
  echo "commit-msg: empty commit message" >&2
  exit 1
fi

if ! [[ "$first_line" =~ ^(feat|fix|docs|style|refactor|perf|test|build|ci|chore|revert)(\\([^)]+\\))?(!)?:\ .+ ]]; then
  echo "commit-msg: must follow Conventional Commits (e.g., feat(scope): summary)" >&2
  exit 1
fi

length=${#first_line}
if (( length > max_chars )); then
  echo "commit-msg: first line is ${length} chars (max ${max_chars})" >&2
  exit 1
fi
