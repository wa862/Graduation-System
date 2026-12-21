$ErrorActionPreference='Stop'
$homeDir='E:\InterviewMind-Neo4j-5.26.20'
if(!(Test-Path $homeDir)){New-Item -ItemType Junction -Path $homeDir -Target (Join-Path $PSScriptRoot 'runtime\neo4j-community-5.26.20') | Out-Null}
if(Get-NetTCPConnection -State Listen -LocalPort 7687 -ErrorAction SilentlyContinue){return}
$env:JAVA_HOME='C:\Program Files\Java\jdk-17'
$env:NEO4J_HOME=$homeDir
Start-Process -FilePath "$homeDir\bin\neo4j.bat" -ArgumentList 'console' -WorkingDirectory $homeDir -WindowStyle Hidden -RedirectStandardOutput "$homeDir\logs\console.out" -RedirectStandardError "$homeDir\logs\console.err"
foreach($i in 1..60){
  Start-Sleep -Seconds 1
  if(Get-NetTCPConnection -State Listen -LocalPort 7687 -ErrorAction SilentlyContinue){return}
}
throw 'Neo4j startup failed. Check logs/console.err'
