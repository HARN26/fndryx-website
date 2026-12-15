# Real-file check for the protected page (docs/protected-page.md, step 6).
# Works in Windows PowerShell 5.1.
#
# Run it after the file is uploaded and the passwords are set:
#   powershell -ExecutionPolicy Bypass -File .\scripts\protected-page-check.ps1
#
# It asks for (none of these is shown on screen, printed or saved):
#   - a phrase you pick from your own file (plain words, no punctuation),
#   - one of the passwords,
#   - the path of your own copy of the file, to compare byte for byte,
#   - the store ID (Vercel > Storage > the store; it starts with store_).
#
# It prints only PASS or FAIL lines and status codes, never page content.
# It uses two of the 10 tries per 10 minutes.

param(
  [string]$Site = "https://fndryx.io",
  [string]$StoreId = "",
  [string]$FilePath = "",
  # Only for rehearsing against a stand-in store; leave empty.
  [string]$StoreBaseUrl = ""
)

$ErrorActionPreference = "Stop"
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Net.Http

$Address = "/brief"
$PageFileName = "protected-page.html"
$script:Failures = 0

function Read-Secret([string]$Prompt) {
  $secure = Read-Host -Prompt $Prompt -AsSecureString
  $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
  try { return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
}

function Report([bool]$Ok, [string]$What) {
  if ($Ok) { Write-Host "PASS  $What" -ForegroundColor Green }
  else { Write-Host "FAIL  $What" -ForegroundColor Red; $script:Failures++ }
}

function Get-HeaderText($Response, [string]$Name) {
  $values = $null
  if ($Response.Headers.TryGetValues($Name, [ref]$values)) { return ($values -join ", ") }
  if ($Response.Content -and $Response.Content.Headers.TryGetValues($Name, [ref]$values)) { return ($values -join ", ") }
  return ""
}

$handler = New-Object System.Net.Http.HttpClientHandler
$handler.AllowAutoRedirect = $false
$handler.UseCookies = $false
$client = New-Object System.Net.Http.HttpClient($handler)
$client.Timeout = [TimeSpan]::FromSeconds(60)

function Invoke-Check([string]$Method, [string]$Url, [string]$Password) {
  $request = New-Object System.Net.Http.HttpRequestMessage([System.Net.Http.HttpMethod]::new($Method), $Url)
  if ($Method -eq "POST") {
    $pairs = New-Object 'System.Collections.Generic.List[System.Collections.Generic.KeyValuePair[string,string]]'
    $pairs.Add((New-Object 'System.Collections.Generic.KeyValuePair[string,string]' -ArgumentList "password", $Password))
    $request.Content = [System.Net.Http.FormUrlEncodedContent]::new($pairs)
  }
  $response = $client.SendAsync($request).GetAwaiter().GetResult()
  $bytes = $response.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult()
  return [pscustomobject]@{
    Status       = [int]$response.StatusCode
    Bytes        = $bytes
    Text         = [Text.Encoding]::UTF8.GetString($bytes)
    CacheControl = Get-HeaderText $response "Cache-Control"
    RobotsTag    = Get-HeaderText $response "X-Robots-Tag"
  }
}

function Test-Headers($Result, [string]$What) {
  Report ($Result.CacheControl -match "\bno-store\b" -and $Result.CacheControl -match "\bprivate\b") "$What : Cache-Control says private, no-store"
  Report ($Result.RobotsTag -match "\bnoindex\b") "$What : X-Robots-Tag says noindex"
}

Write-Host "Protected page check for $Site$Address"
Write-Host "Nothing you type below is shown or saved."
$phrase = Read-Secret "A phrase from your file (plain words)"
if ([string]::IsNullOrWhiteSpace($phrase) -or $phrase.Length -lt 8) {
  Write-Host "Pick a phrase of at least 8 characters. Nothing was checked." -ForegroundColor Yellow
  exit 2
}
$password = Read-Secret "One of the passwords"
if ($FilePath -eq "") { $FilePath = Read-Host -Prompt "Path of your own copy of the file" }
$FilePath = $FilePath.Trim('"')
if (-not (Test-Path -LiteralPath $FilePath)) {
  Write-Host "File not found at that path. Nothing was checked." -ForegroundColor Yellow
  exit 2
}
if ($StoreBaseUrl -eq "") {
  if ($StoreId -eq "") { $StoreId = Read-Host -Prompt "Store ID (starts with store_)" }
  $id = $StoreId.Trim() -replace "^store_", ""
  $StoreBaseUrl = "https://$id.private.blob.vercel-storage.com"
}
$localBytes = [IO.File]::ReadAllBytes((Resolve-Path -LiteralPath $FilePath))

# Before any request: the phrase must be in your own copy of the file, or the
# checks below would prove nothing.
if (-not [Text.Encoding]::UTF8.GetString($localBytes).Contains($phrase)) {
  Write-Host "Your phrase is not in your file as typed. Copy plain words from one line of the file and run again. Nothing was checked." -ForegroundColor Yellow
  exit 2
}

$sha = [Security.Cryptography.SHA256]::Create()
$localHash = [BitConverter]::ToString($sha.ComputeHash($localBytes))

# 1. No password: the form only.
$r = Invoke-Check "GET" "$Site$Address" $null
Report ($r.Status -eq 200) "no password : answers with the form (status $($r.Status))"
Report (-not $r.Text.Contains($phrase)) "no password : your phrase is NOT in the response"
Test-Headers $r "no password"

# 2. A wrong password (made up here, never shown).
$wrong = "wrong-" + [guid]::NewGuid().ToString("N")
$r = Invoke-Check "POST" "$Site$Address" $wrong
Report ($r.Status -eq 403) "wrong password : refused (status $($r.Status))"
Report (-not $r.Text.Contains($phrase)) "wrong password : your phrase is NOT in the response"
Test-Headers $r "wrong password"

# 3. The right password: the whole file, unchanged.
$r = Invoke-Check "POST" "$Site$Address" $password
Report ($r.Status -eq 200) "right password : answers (status $($r.Status))"
Report ($r.Text.Contains($phrase)) "right password : your phrase was found, as expected"
$servedHash = [BitConverter]::ToString($sha.ComputeHash($r.Bytes))
Report ($servedHash -eq $localHash) "right password : the response is your file byte for byte ($($r.Bytes.Length) bytes)"
$head = $r.Text
$headEnd = $head.IndexOf("</head>", [StringComparison]::OrdinalIgnoreCase)
if ($headEnd -ge 0) { $head = $head.Substring(0, $headEnd) }
$metaRobots = ($head -match "<meta[^>]*name\s*=\s*[""']?robots[""']?[^>]*noindex") -or ($head -match "<meta[^>]*content\s*=\s*[""'][^""']*noindex[^""']*[""'][^>]*name\s*=\s*[""']?robots")
Report ($r.Status -eq 200 -and $metaRobots) "right password : your file's head carries the robots noindex line"
Test-Headers $r "right password"

# 4. The stored file asked for directly, with no key: refused.
foreach ($suffix in @("", "?download=1")) {
  $url = "$StoreBaseUrl/$PageFileName$suffix"
  try {
    $r = Invoke-Check "GET" $url $null
    Report ($r.Status -ge 400) "store address$suffix : refused (status $($r.Status))"
    Report (-not $r.Text.Contains($phrase)) "store address$suffix : your phrase is NOT in the response"
  } catch {
    Report $false "store address$suffix : could not be reached at all. Check the store ID and run again."
  }
}

$phrase = $null; $password = $null
$client.Dispose()
Write-Host ""
if ($script:Failures -eq 0) {
  Write-Host "All checks passed." -ForegroundColor Green
  exit 0
} else {
  Write-Host "$($script:Failures) check(s) failed." -ForegroundColor Red
  Write-Host "If your phrase was found where it should NOT be, take the page down now: delete protected-page.html in the store." -ForegroundColor Red
  exit 1
}
