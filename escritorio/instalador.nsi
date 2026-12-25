Unicode true
!include "MUI2.nsh"
Name "Unir PDF"
OutFile "dist\Instalar-Unir-PDF.exe"
InstallDir "$LOCALAPPDATA\Programs\Unir PDF"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "icon.ico"
!define UN "Software\Microsoft\Windows\CurrentVersion\Uninstall\UnirPDF"
!define MUI_FINISHPAGE_RUN "$INSTDIR\Unir PDF.exe"
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Spanish"
Section
  SetOutPath "$INSTDIR"
  File /r "dist\Unir PDF-win32-x64\*.*"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  CreateShortcut "$SMPROGRAMS\Unir PDF.lnk" "$INSTDIR\Unir PDF.exe"
  CreateShortcut "$DESKTOP\Unir PDF.lnk" "$INSTDIR\Unir PDF.exe"
  WriteRegStr HKCU "${UN}" "DisplayName" "Unir PDF"
  WriteRegStr HKCU "${UN}" "DisplayIcon" "$INSTDIR\Unir PDF.exe"
  WriteRegStr HKCU "${UN}" "UninstallString" '"$INSTDIR\Desinstalar.exe"'
SectionEnd
Section "Uninstall"
  RMDir /r "$INSTDIR\resources"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\*.*"
  RMDir "$INSTDIR"
  Delete "$SMPROGRAMS\Unir PDF.lnk"
  Delete "$DESKTOP\Unir PDF.lnk"
  DeleteRegKey HKCU "${UN}"
SectionEnd
