$ErrorActionPreference = "Stop"

$repositoryRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
$cliDirectory = Join-Path $repositoryRoot "cli"
$temporaryBase = if ($env:RUNNER_TEMP) {
  $env:RUNNER_TEMP
} else {
  [System.IO.Path]::GetTempPath()
}
$smokeDirectory = Join-Path $temporaryBase ("sdd-bootstrap-smoke-" + [guid]::NewGuid().ToString("N"))
$packageDirectory = Join-Path $smokeDirectory "package"
$consumerDirectory = Join-Path $smokeDirectory "consumer"
$projectDirectory = Join-Path $smokeDirectory "project"

try {
  New-Item -ItemType Directory -Path $packageDirectory, $consumerDirectory, $projectDirectory -Force | Out-Null

  Push-Location $cliDirectory
  try {
    $packageJson = Get-Content -Raw -Path (Join-Path $cliDirectory "package.json") | ConvertFrom-Json
    $packOutput = & npm pack --json --pack-destination $packageDirectory
    if ($LASTEXITCODE -ne 0) {
      throw "npm pack failed with exit code $LASTEXITCODE."
    }

    $packInfo = @($packOutput -join "`n" | ConvertFrom-Json)[0]
    if ($packInfo.name -ne $packageJson.name -or $packInfo.version -ne $packageJson.version) {
      throw "npm pack produced unexpected package metadata."
    }
  } finally {
    Pop-Location
  }

  $tarballPath = Join-Path $packageDirectory $packInfo.filename
  if (-not (Test-Path -LiteralPath $tarballPath -PathType Leaf)) {
    throw "Packed CLI tarball was not created: $tarballPath"
  }

  & npm install --prefix $consumerDirectory --no-audit --no-fund $tarballPath
  if ($LASTEXITCODE -ne 0) {
    throw "Installing the packed CLI failed with exit code $LASTEXITCODE."
  }

  $cliEntry = Join-Path $consumerDirectory "node_modules\sdd-cli\dist\index.js"
  if (-not (Test-Path -LiteralPath $cliEntry -PathType Leaf)) {
    throw "Installed CLI entry point is missing: $cliEntry"
  }

  Push-Location $projectDirectory
  try {
    & node $cliEntry init --mode mvp --tier small --yes --name "CI Smoke"
    if ($LASTEXITCODE -ne 0) {
      throw "The packed CLI init command failed with exit code $LASTEXITCODE."
    }
  } finally {
    Pop-Location
  }

  $expectedFiles = @(
    "AGENTS.md",
    "sdd\FEATURES.md",
    "sdd\mvp\BRIEF.md",
    "sdd.manifest.json"
  )

  foreach ($relativePath in $expectedFiles) {
    $expectedPath = Join-Path $projectDirectory $relativePath
    if (-not (Test-Path -LiteralPath $expectedPath -PathType Leaf)) {
      throw "Bootstrap smoke test did not generate $relativePath."
    }
  }

  $agentsLines = (Get-Content -Path (Join-Path $projectDirectory "AGENTS.md")).Count
  if ($agentsLines -ge 150) {
    throw "Generated AGENTS.md must remain under 150 lines (found $agentsLines)."
  }

  $manifest = Get-Content -Raw -Path (Join-Path $projectDirectory "sdd.manifest.json") | ConvertFrom-Json
  if ($manifest.schemaVersion -ne 1 -or $manifest.mode -ne "mvp" -or $manifest.tier -ne "small") {
    throw "Generated manifest has unexpected schema version, mode, or tier."
  }

  $projectRoot = [System.IO.Path]::GetFullPath($projectDirectory).TrimEnd("\") + "\"
  foreach ($managedFile in $manifest.managedFiles) {
    $targetPath = [System.IO.Path]::GetFullPath(
      [System.IO.Path]::Combine($projectDirectory, $managedFile.target.Replace("/", "\"))
    )
    if (-not $targetPath.StartsWith($projectRoot, [System.StringComparison]::OrdinalIgnoreCase)) {
      throw "Manifest target escapes the smoke project: $($managedFile.target)"
    }
    if (-not (Test-Path -LiteralPath $targetPath -PathType Leaf)) {
      throw "Manifest target does not exist: $($managedFile.target)"
    }
  }

  Write-Output "Packaged CLI bootstrap smoke test passed: generated files and $($manifest.managedFiles.Count) manifest targets verified."
} finally {
  if (Test-Path -LiteralPath $smokeDirectory) {
    Remove-Item -LiteralPath $smokeDirectory -Recurse -Force
  }
}
