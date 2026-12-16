#!/usr/bin/env bash
# Read-only import of a deployed FAČR Edge Function into supabase/functions.
# Requires a Supabase CLI login, deliberately does not deploy or git commit.
set -euo pipefail

if [[ $# -ne 2 ]]; then
  echo "Usage: bash scripts/download-facr-function.sh <PROJECT_REF> <EXACT_FUNCTION_NAME>" >&2
  exit 2
fi

project_ref="$1"
function_name="$2"

if [[ ! "$project_ref" =~ ^[a-z0-9]{10,40}$ ]]; then
  echo "Invalid Supabase project ref." >&2
  exit 2
fi
if [[ ! "$function_name" =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]*$ ]]; then
  echo "Invalid Edge Function name." >&2
  exit 2
fi

cd "$(dirname "$0")/.."
if [[ ! -d .git ]]; then
  echo "Run inside a Git working tree (not a raw archive)." >&2
  exit 2
fi

destination="supabase/functions/$function_name"
if [[ -e "$destination" ]]; then
  echo "Refusing to overwrite an existing function at $destination." >&2
  exit 1
fi

npx --yes supabase functions download "$function_name" --project-ref "$project_ref" --use-api

if [[ ! -f "$destination/index.ts" ]]; then
  echo "Download did not produce $destination/index.ts; inspect the CLI output." >&2
  exit 1
fi

echo "Downloaded deployed source to $destination."
echo "Before committing: review all files for hard-coded secrets/token values."
echo "No deploy or git commit was performed automatically."
git status --short -- "$destination"
