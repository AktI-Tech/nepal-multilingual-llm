# Bootstrap or refresh the three Nepal oral dataset repos under your HF user/org.
# Requires: `hf` CLI logged in (`hf auth whoami`).
# Usage:  pwsh scripts/hf_bootstrap_datasets.ps1
# Optional:  $env:HF_ORG = "nepalAKT"   # to use an org instead of AkAiNp

$ErrorActionPreference = "Stop"
$Org = if ($env:HF_ORG) { $env:HF_ORG } else { "AkAiNp" }
$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
$Hub = Join-Path $Root "data\hf\hub"

$repos = @(
  "nepal-oral-demo",
  "nepal-oral-packs-open",
  "nepal-oral-speech-research"
)

Write-Host "HF_ORG=$Org"
hf auth whoami

foreach ($name in $repos) {
  $id = "$Org/$name"
  Write-Host "Creating $id ..."
  hf repos create $id --repo-type dataset --exist-ok
  $local = Join-Path $Hub $name
  if (-not (Test-Path $local)) {
    throw "Missing local staging folder: $local"
  }
  Write-Host "Uploading $local -> $id"
  hf upload $id $local . --repo-type dataset --commit-message "Sync dataset card and files from monorepo"
}

Write-Host "Setting gated access on speech-research..."
python -c "from huggingface_hub import HfApi; import os; org=os.environ.get('HF_ORG','AkAiNp'); HfApi().update_repo_settings(repo_id=f'{org}/nepal-oral-speech-research', repo_type='dataset', gated='auto'); print('ok')"

Write-Host "Done."
Write-Host "  https://huggingface.co/datasets/$Org/nepal-oral-demo"
Write-Host "  https://huggingface.co/datasets/$Org/nepal-oral-packs-open"
Write-Host "  https://huggingface.co/datasets/$Org/nepal-oral-speech-research"
