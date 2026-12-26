$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Storage.StorageFile,Windows.Storage,ContentType=WindowsRuntime]
$null=[Windows.Graphics.Imaging.BitmapDecoder,Windows.Graphics.Imaging,ContentType=WindowsRuntime]
$null=[Windows.Media.Ocr.OcrEngine,Windows.Foundation,ContentType=WindowsRuntime]
$async=([System.WindowsRuntimeSystemExtensions].GetMethods()|Where-Object {$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.IsGenericMethod -and $_.GetGenericArguments().Count -eq 1})[0]
function Wait-WinOp($op,$type){$t=$async.MakeGenericMethod($type).Invoke($null,@($op));$t.GetAwaiter().GetResult()}
$engine=[Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
if(!$engine){throw 'Windows OCR engine unavailable'}
Get-ChildItem "$PSScriptRoot/../.exam-sources/national/img","$PSScriptRoot/../.exam-sources/national/big" -Filter '*.png'|ForEach-Object {
$path=$_.FullName
if(!(Test-Path "$path.txt")){
$f=Wait-WinOp ([Windows.Storage.StorageFile]::GetFileFromPathAsync($path)) ([Windows.Storage.StorageFile])
$stream=Wait-WinOp ($f.OpenReadAsync()) ([Windows.Storage.Streams.IRandomAccessStreamWithContentType])
$d=Wait-WinOp ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($stream)) ([Windows.Graphics.Imaging.BitmapDecoder])
$bmp=Wait-WinOp ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
$o=Wait-WinOp ($engine.RecognizeAsync($bmp)) ([Windows.Media.Ocr.OcrResult])
[IO.File]::WriteAllText("$path.txt",$o.Text)
$bmp.Dispose();$stream.Dispose()
}
}
