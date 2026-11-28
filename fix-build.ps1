# Run this script from the root of the MISS DOOD project.
# Remove four unrelated, unreferenced car-appointment files causing the build failures.
$ErrorActionPreference = 'Stop'
if (-not (Test-Path -LiteralPath './package.json')) {
  throw 'Run this script from the project root (folder containing package.json).'
}
$paths = @(
  'src/app/api/admin/appointments/route.ts',
  'src/app/api/admin/security/delete-pin/route.ts',
  'src/components/admin/AppointmentsManager.tsx',
  'src/components/admin/SecurityManager.tsx'
)
foreach ($path in $paths) {
  if (Test-Path -LiteralPath $path) {
    Remove-Item -LiteralPath $path -Force
    Write-Host "Removed: $path"
  } else {
    Write-Host "Already absent: $path"
  }
}
Write-Host 'Done. Run: npm run typecheck; npm run build'
