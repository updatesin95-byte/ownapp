$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
New-Item -ItemType Directory -Force models | Out-Null
$hash = '1adf0b11065d8ad2e8123ea110d1ec956dab4ab038eab665614adba04b6c3370'
if (Test-Path models/akhil.gguf) {
  if ((Get-FileHash models/akhil.gguf).Hash -eq $hash) { return }
  throw 'Unexpected model file. Move it aside before retrying.'
}
curl.exe -fsSL --retry 3 -o models/chat.partial 'https://huggingface.co/bartowski/Qwen2.5-1.5B-Instruct-GGUF/resolve/main/Qwen2.5-1.5B-Instruct-Q4_K_M.gguf?download=true'
if ($LASTEXITCODE -ne 0 -or (Get-FileHash models/chat.partial).Hash -ne $hash) {throw 'Model download or verification failed'}
Rename-Item -LiteralPath models/chat.partial -NewName akhil.gguf
