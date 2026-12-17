$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
foreach ($python in 'py', 'python') {
    if (Get-Command $python -ErrorAction SilentlyContinue) {
        $flags = @()
        if ($python -eq 'py') { $flags = @('-3') }
        & $python @flags -c 'import sys; sys.exit(sys.version_info < (3,11))'
        if ($LASTEXITCODE -eq 0) {
            & $python @flags scripts/launch.py
            exit $LASTEXITCODE
        }
    }
}
throw 'Install Python 3.11+ with the Python launcher.'
