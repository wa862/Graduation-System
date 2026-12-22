$ErrorActionPreference='Stop'
& (Join-Path $PSScriptRoot 'start-neo4j.ps1')
$server=Join-Path $PSScriptRoot 'interview-server'
if(!(Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue)){
  Start-Process java -ArgumentList '-jar target/interview-server-1.0.jar --server.port=3000' -WorkingDirectory $server -WindowStyle Hidden -RedirectStandardOutput "$server/server3000.log" -RedirectStandardError "$server/server3000.err"
}
foreach($i in 1..30){
  try {
    $graph=Invoke-RestMethod 'http://localhost:3000/api/mind' -TimeoutSec 15
    if($graph.graphEngine -eq 'Neo4j'){break}
  }catch{Start-Sleep -Seconds 1}
}
if($graph.graphEngine -ne 'Neo4j'){throw 'Graph unavailable. Check interview-server/server3000.log'}
foreach($app in @('platform','admin','enterprise')){
  $port=if($app -eq 'platform'){5173}elseif($app -eq 'admin'){5174}else{5175}
  if(!(Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue)){
    Start-Process node -ArgumentList "node_modules/vite/bin/vite.js --port $port --strictPort" -WorkingDirectory (Join-Path $PSScriptRoot $app) -WindowStyle Hidden
  }
}
Write-Output "Neo4j connected. Topics: $($graph.topics.Count)"
