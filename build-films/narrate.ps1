param([string]$Source='script',[string]$Prefix='')
Set-Location $PSScriptRoot
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$speaker=New-Object System.Speech.Synthesis.SpeechSynthesizer
$speaker.SelectVoice('Microsoft Zira Desktop')
$list=Get-Content "$Source.json" -Raw -Encoding UTF8 | ConvertFrom-Json
for($i=0;$i -lt $list.Count;$i++){
  for($j=1;$j -le 3;$j++){
    $speaker.SetOutputToWaveFile("$PSScriptRoot\$Prefix$i-$j.wav")
    $speaker.Speak($list[$i][$j].Split('|')[1])
    $speaker.SetOutputToNull()
  }
}
$speaker.Dispose()
