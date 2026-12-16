param([switch]$SkipWeb)
$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot\.."
$sdk="$env:LOCALAPPDATA\Android\Sdk"
$tools="$sdk\build-tools\36.0.0"
$jar="$sdk\platforms\android-36\android.jar"
$env:JAVA_HOME='C:\Program Files\Java\jdk-21'
$env:Path="$env:JAVA_HOME\bin;$tools;$env:Path"
function Check-Build { if($LASTEXITCODE){throw "Build failed ($LASTEXITCODE)"} }
$b='android/build'
if(!$SkipWeb){
  & node_modules\.bin\tsc.cmd --noEmit
  Check-Build
  & node_modules\.bin\vite.cmd build --mode android --outDir android/build/web
  Check-Build
}
if((Get-FileHash models/mobile.gguf).Hash -ne '6eb923e7d26e9cea28811e1a8e852009b21242fb157b26149d3b188f3a8c8653'){throw 'Unexpected mobile model'}
New-Item -Type Directory -Force "$b/res/drawable-nodpi","$b/classes","$b/dex" | Out-Null
Copy-Item public/512.png "$b/res/drawable-nodpi/icon.png" -Force
& javac --release 8 -classpath $jar -d "$b/classes" android/MainActivity.java
Check-Build
$classes=(Get-ChildItem "$b/classes" -Recurse -Filter '*.class').FullName
& d8.bat --min-api 28 --lib $jar --output "$b/dex" $classes
Check-Build
& aapt2.exe compile --dir "$b/res" -o "$b/res.zip"
Check-Build
& aapt2.exe link -I $jar --manifest android/AndroidManifest.xml -o "$b/base.apk" "$b/res.zip"
Check-Build
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive=[IO.Compression.ZipFile]::Open("$pwd\$b\base.apk",'Update')
try{
  $base=(Resolve-Path "$b/web").Path
  Get-ChildItem $base -Recurse -File | ForEach-Object {
    $name='assets'+$_.FullName.Substring($base.Length).Replace('\','/')
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,$_.FullName,$name,'Optimal') | Out-Null
  }
  foreach($entry in @(@("$b/dex/classes.dex",'classes.dex'),@('models/mobile.gguf','assets/mobile.gguf'),@('node_modules/@wllama/wllama/LICENCE','assets/wllama-license.txt'),@('android/Qwen-LICENSE','assets/Qwen-LICENSE.txt'))){
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,"$pwd\$($entry[0])",$entry[1],'NoCompression') | Out-Null
  }
}finally{$archive.Dispose()}
& zipalign.exe -f 4 "$b/base.apk" "$b/aligned.apk"
Check-Build
$keys="$HOME\.android\akhil-os"
New-Item -Type Directory -Force $keys | Out-Null
$key="$keys\release.p12"
if(!(Test-Path $key)){
  $random=New-Object byte[] 32
  [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($random)
  ConvertFrom-SecureString (ConvertTo-SecureString ([Convert]::ToBase64String($random)) -AsPlainText -Force) | Set-Content "$keys\secret"
}
$env:AKHIL_SIGN=([Net.NetworkCredential]::new('',(Get-Content "$keys\secret"|ConvertTo-SecureString))).Password
try{
  if(!(Test-Path $key)){
    & keytool.exe -genkeypair -alias akhil -keystore $key -storepass:env AKHIL_SIGN -keyalg RSA -keysize 3072 -validity 10950 -dname 'CN=AKHIL OS'
    Check-Build
  }
  $apk='AKHIL-OS-1.1.0.apk'
  & apksigner.bat sign --ks $key --ks-pass env:AKHIL_SIGN --v4-signing-enabled false --out $apk "$b/aligned.apk"
  Check-Build
  & apksigner.bat verify --verbose $apk
  Check-Build
  & zipalign.exe -c 4 $apk
  Check-Build
  $zip=[IO.Compression.ZipFile]::OpenRead("$pwd\$apk")
  try {
    Get-ChildItem $base -Recurse -File | ForEach-Object {
      $name='assets'+$_.FullName.Substring($base.Length).Replace('\','/')
      if ($zip.GetEntry($name).Length -ne $_.Length) {throw "Missing or corrupt $name"}
    }
    if ($zip.GetEntry('assets/mobile.gguf').Length -ne 397808192){throw "Missing model"}
  } finally {$zip.Dispose()}
  Get-FileHash $apk
}finally{Remove-Item Env:AKHIL_SIGN}

