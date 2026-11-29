<#
.SYNOPSIS
Rebuilds the custom QMK firmware (VIA V3 + SignalRGB Per-Key RGB) for CIDOO QK61 V2.
.DESCRIPTION
Clones SRGBmods/EpomakerQMK at the pinned tested commit, initializes required submodules,
applies the SignalRGB non-echo/brightness-cap patch to quantum/via.c, copies the studio
keymap, compiles using MSYS2 UCRT64 arm-none-eabi-gcc, and verifies ES32FS026 bounds.
#>
param(
    [string]$WorkDir = "$env:TEMP\cidoo-qk61-qmk-build",
    [string]$OutputBin = (Join-Path $PSScriptRoot "..\..\public\firmware\cidoo_qk61_v2_studio.bin"),
    [string]$MsysRoot = $(if (Test-Path "C:\QMK_MSYS\usr\bin\bash.exe") { "C:\QMK_MSYS" } else { "C:\msys64" })
)

$ErrorActionPreference = "Stop"
$PinnedCommit = "b72bc615241a8327f3823ba39f8650bbade64eae"
$BashExe = Join-Path $MsysRoot "usr\bin\bash.exe"
$ArmSizeExe = @(
    (Join-Path $MsysRoot "ucrt64\bin\arm-none-eabi-size.exe"),
    (Join-Path $MsysRoot "mingw64\bin\arm-none-eabi-size.exe")
) | Where-Object { Test-Path $_ } | Select-Object -First 1

if (-not (Test-Path $BashExe)) {
    throw "MSYS2 / QMK MSYS bash not found at $BashExe. Install QMK MSYS or MSYS2 first."
}

$PatchWin = Join-Path $PSScriptRoot "patches\via-signalrgb.patch"
$KeymapWin = Join-Path $PSScriptRoot "keymaps\studio"

if (-not (Test-Path $WorkDir)) {
    New-Item -ItemType Directory -Force -Path $WorkDir | Out-Null
}

$QmkRepo = Join-Path $WorkDir "epomaker-qmk"
if (-not (Test-Path $QmkRepo)) {
    Write-Host "Cloning SRGBmods/EpomakerQMK at $PinnedCommit..."
    git clone --depth 1 https://github.com/SRGBmods/EpomakerQMK.git $QmkRepo
    git -C $QmkRepo fetch --depth 1 origin $PinnedCommit
    git -C $QmkRepo checkout $PinnedCommit
} else {
    Write-Host "Using existing QMK tree at $QmkRepo"
    git -C $QmkRepo checkout -- quantum/via.c lib/rdmctmzt_common/user_logo_led.c lib/rdmctmzt_common/user_logo_led.h
}

Write-Host "Updating required submodules (chibios, chibios-contrib, printf, lufa)..."
git -C $QmkRepo submodule update --init --depth 1 lib/chibios lib/chibios-contrib lib/printf lib/lufa

Write-Host "Applying SignalRGB VIA patch and copying keymaps/studio..."
git -C $QmkRepo apply --whitespace=nowarn $PatchWin
$TargetKeymap = Join-Path $QmkRepo "keyboards\cidoo\qk61\keymaps\studio"
New-Item -ItemType Directory -Force -Path $TargetKeymap | Out-Null
Copy-Item (Join-Path $KeymapWin "*") $TargetKeymap -Force

$UseMingw64 = Test-Path (Join-Path $MsysRoot "mingw64\bin\arm-none-eabi-gcc.exe")
$MsysSys = if ($UseMingw64) { "MINGW64" } else { "UCRT64" }
$BinDirPrefix = if ($UseMingw64) { "/mingw64/bin" } else { "/ucrt64/bin" }

$ScriptLines = @(
    '#!/bin/bash',
    'set -e',
    "export PATH=${BinDirPrefix}:/usr/bin:`$PATH",
    "export MSYSTEM=${MsysSys}",
    "cd `"`$(cygpath -u '$QmkRepo')`"",
    'SKIP_GIT=yes make -j4 cidoo/qk61/v2:studio'
)
$BuildSh = Join-Path $MsysRoot "tmp\build_qk61_studio.sh"
[System.IO.File]::WriteAllLines($BuildSh, $ScriptLines, [System.Text.UTF8Encoding]::new($false))

Write-Host "Compiling cidoo/qk61/v2:studio..."
& $BashExe "/tmp/build_qk61_studio.sh"
if ($LASTEXITCODE -ne 0) {
    throw "QMK compilation failed with exit code $LASTEXITCODE"
}

$BuiltBin = Join-Path $QmkRepo "cidoo_qk61_v2_studio.bin"
$BuiltElf = Join-Path $QmkRepo ".build\cidoo_qk61_v2_studio.elf"
if (-not (Test-Path $BuiltBin)) {
    throw "Expected compiled binary missing: $BuiltBin"
}

if (Test-Path $ArmSizeExe) {
    & $ArmSizeExe $BuiltElf
}

$BinBytes = [System.IO.File]::ReadAllBytes($BuiltBin)
$MaxSafeAppBytes = 0x19400 # Keep below persistent Studio Flash page (0x1BC00 - 0x2800 bootloader remap)
if ($BinBytes.Length -ge $MaxSafeAppBytes) {
    throw "Firmware binary size ($($BinBytes.Length) bytes) exceeds safe ES32FS026 limit before Studio Flash page ($MaxSafeAppBytes bytes)!"
}

$StackPtr = [BitConverter]::ToUInt32($BinBytes, 0)
$ResetVec = [BitConverter]::ToUInt32($BinBytes, 4)
Write-Host ("Verified .bin size: {0} bytes | StackPtr=0x{1:X8} | ResetVec=0x{2:X8}" -f $BinBytes.Length, $StackPtr, $ResetVec)
if ($StackPtr -ne 0x20000400 -or $ResetVec -lt 0x100 -or ($ResetVec -band 1) -eq 0) {
    throw "Unexpected ARM Cortex-M0 vector table header in compiled .bin!"
}

$ResolvedOut = [System.IO.Path]::GetFullPath($OutputBin)
New-Item -ItemType Directory -Force -Path ([System.IO.Path]::GetDirectoryName($ResolvedOut)) | Out-Null
Copy-Item $BuiltBin $ResolvedOut -Force
Write-Host "Saved firmware to $ResolvedOut"
