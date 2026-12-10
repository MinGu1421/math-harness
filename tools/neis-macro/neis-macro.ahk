; ============================================================
; 하네스 전용 NEIS 자동 입력 매크로 (AutoHotkey v2)
;
; 하는 일:
;   교사 대시보드에서 내려받은 확정 문장 파일(.txt)을 읽어,
;   사용자가 NEIS 첫 학생 평가결과 칸을 클릭한 뒤 F9를 누르면
;   문장 붙여넣기(Ctrl+V) -> Tab 이동을 학생 수만큼 반복합니다.
;
; 하지 않는 일:
;   NEIS에 로그인하거나, NEIS 화면을 직접 읽거나, 저장 버튼을 누르지 않습니다.
;   입력이 끝나면 반드시 NEIS 화면에서 순서와 내용을 확인한 뒤 직접 저장하세요.
;
; 단축키:
;   F9  : 입력 시작 (준비 완료 상태에서만 동작)
;   F10 : 일시정지 / 계속
;   Esc : 입력 중단 (입력 중에만 동작)
;
; 파일 형식 (대시보드 내려받기와 동일):
;   UTF-8(BOM) 탭 구분 텍스트. #로 시작하는 줄은 안내 줄입니다.
;   학생 줄: 번호 <탭> 이름 <탭> 수준 <탭> 문장
;   칸 안의 탭·줄바꿈은 \t \n 으로 바꿔 저장되어 있어 여기서 되돌립니다.
; ============================================================

#Requires AutoHotkey v2.0
#SingleInstance Force
SendMode "Input"
SetWorkingDir A_ScriptDir

; ---------- 전역 상태 ----------
global Rows := []          ; {no, name, level, text} 배열
global LoadedPath := ""
global Prepared := false   ; 시작 전 확인 창을 통과했는지
global Running := false
global Paused := false
global Stopped := false

; ---------- 화면 ----------
global MainGui := Gui("+AlwaysOnTop", "하네스 NEIS 자동 입력 매크로")
MainGui.SetFont("s10", "Malgun Gothic")
MainGui.AddText("w560", "1. 대시보드에서 내려받은 매크로용 파일(.txt)을 고르세요.")
global PathEdit := MainGui.AddEdit("w440 ReadOnly", "")
global BrowseBtn := MainGui.AddButton("x+8 w112", "파일 고르기")
BrowseBtn.OnEvent("Click", BrowseFile)

MainGui.AddText("xm w560", "2. Tab 횟수와 입력 간격을 확인하세요. (NEIS에서 평가결과 칸 다음 학생 칸까지 Tab 2번이 기본값)")
MainGui.AddText("xm w90", "Tab 횟수")
global TabEdit := MainGui.AddEdit("x+8 w70 Number", "2")
MainGui.AddUpDown("Range0-10", 2)
MainGui.AddText("x+24 w110", "입력 간격(ms)")
global DelayEdit := MainGui.AddEdit("x+8 w90 Number", "350")
MainGui.AddUpDown("Range100-3000", 350)

MainGui.AddText("xm w560", "3. 아래 목록에서 학생 순서와 첫 문장을 확인하고 [준비 완료]를 누르세요.")
global List := MainGui.AddListView("xm w560 r8 Grid", ["번호", "이름", "수준", "문장 미리보기"])
List.ModifyCol(1, 50)
List.ModifyCol(2, 90)
List.ModifyCol(3, 50)
List.ModifyCol(4, 360)

global StatusText := MainGui.AddText("xm w560", "아직 파일을 고르지 않았어요.")
global PrepareBtn := MainGui.AddButton("xm w150 Default", "준비 완료")
PrepareBtn.OnEvent("Click", PrepareMacro)
global PauseBtn := MainGui.AddButton("x+8 w150", "일시정지 (F10)")
PauseBtn.OnEvent("Click", TogglePause)
global StopBtn := MainGui.AddButton("x+8 w150", "중단 (Esc)")
StopBtn.OnEvent("Click", StopMacro)
MainGui.AddText("xm w560", "준비 완료 뒤 NEIS 첫 학생 평가결과 칸을 클릭하고 F9를 누르면 입력이 시작됩니다. 끝나면 NEIS에서 확인 후 직접 저장하세요.")
MainGui.OnEvent("Close", (*) => ExitApp())
MainGui.Show()

; Esc는 입력 중에만 가로챈다. 평소 Esc 사용을 방해하지 않기 위해서다.
Hotkey "Escape", StopMacro, "Off"

; ---------- 파일 읽기와 파싱 ----------
BrowseFile(*) {
    global Rows, LoadedPath, Prepared
    if (Running)
        return
    path := FileSelect(1, , "매크로용 문장 파일 고르기", "NEIS 매크로 파일 (*.txt; *.tsv)")
    if (path = "")
        return
    try {
        ; 대시보드는 UTF-8(BOM)으로 내려받는다. BOM이 있으면 AutoHotkey가 알아서 건너뛴다.
        content := FileRead(path, "UTF-8")
    } catch as err {
        MsgBox "파일을 읽지 못했어요.`n" err.Message, "NEIS 매크로", "Iconx"
        return
    }
    parsed := ParseMacroText(content)
    if (parsed.Length = 0) {
        MsgBox "읽을 수 있는 학생 문장이 없어요.`n대시보드의 [매크로용 파일 내려받기]로 만든 파일인지 확인해 주세요.", "NEIS 매크로", "Iconx"
        return
    }
    Rows := parsed
    LoadedPath := path
    Prepared := false
    PathEdit.Value := path
    RefreshList()
    SetStatus(Rows.Length "명을 읽었어요. 순서와 첫 문장을 확인하고 [준비 완료]를 눌러 주세요.")
}

ParseMacroText(content) {
    result := []
    Loop Parse, content, "`n", "`r" {
        line := A_LoopField
        if (line = "" || SubStr(line, 1, 1) = "#")
            continue
        parts := StrSplit(line, "`t")
        if (parts.Length < 4)
            continue
        ; 문장 칸에 탭이 남아 있어도 잃지 않도록 4번째 칸부터 다시 합친다.
        text := parts[4]
        Loop parts.Length - 4
            text .= "`t" parts[A_Index + 4]
        result.Push({
            no: UnescapeField(parts[1]),
            name: UnescapeField(parts[2]),
            level: UnescapeField(parts[3]),
            text: UnescapeField(text)
        })
    }
    return result
}

; 대시보드가 바꿔 둔 \\ \t \r \n 을 원래 문자로 되돌린다.
UnescapeField(value) {
    out := ""
    i := 1
    while (i <= StrLen(value)) {
        ch := SubStr(value, i, 1)
        if (ch = "\" && i < StrLen(value)) {
            next := SubStr(value, i + 1, 1)
            if (next = "t")
                out .= "`t"
            else if (next = "n")
                out .= "`n"
            else if (next = "r")
                out .= "`r"
            else if (next = "\")
                out .= "\"
            else
                out .= ch next
            i += 2
        } else {
            out .= ch
            i += 1
        }
    }
    return out
}

RefreshList() {
    List.Delete()
    for row in Rows {
        preview := row.text
        if (StrLen(preview) > 60)
            preview := SubStr(preview, 1, 60) "…"
        List.Add(, row.no, row.name, row.level, preview)
    }
}

SetStatus(message) {
    StatusText.Value := message
}

; ---------- 설정 확인 ----------
ReadSettings() {
    try {
        tabCount := Integer(TabEdit.Value)
        delayMs := Integer(DelayEdit.Value)
    } catch {
        MsgBox "Tab 횟수와 입력 간격에 숫자를 넣어 주세요.", "NEIS 매크로", "Iconx"
        return ""
    }
    if (tabCount < 0 || tabCount > 10) {
        MsgBox "Tab 횟수는 0~10 사이로 넣어 주세요.", "NEIS 매크로", "Iconx"
        return ""
    }
    if (delayMs < 100 || delayMs > 3000) {
        MsgBox "입력 간격은 100~3000ms 사이로 넣어 주세요.", "NEIS 매크로", "Iconx"
        return ""
    }
    return { tabCount: tabCount, delayMs: delayMs }
}

; ---------- 시작 전 확인 ----------
PrepareMacro(*) {
    global Prepared
    if (Running)
        return
    if (Rows.Length = 0) {
        MsgBox "먼저 매크로용 파일을 골라 주세요.", "NEIS 매크로", "Iconi"
        return
    }
    settings := ReadSettings()
    if (!IsObject(settings))
        return
    first := Rows[1]
    preview := first.text
    if (StrLen(preview) > 120)
        preview := SubStr(preview, 1, 120) "…"
    answer := MsgBox(
        "학생 " Rows.Length "명의 문장을 순서대로 입력합니다.`n`n"
        . "첫 학생: " first.no "번 " first.name " (" first.level ")`n"
        . "첫 문장: " preview "`n`n"
        . "Tab 횟수: " settings.tabCount "회 / 입력 간격: " settings.delayMs "ms`n`n"
        . "확인을 누른 뒤 NEIS 첫 학생 평가결과 칸을 클릭하고 F9를 누르세요.`n"
        . "입력 중에는 마우스와 키보드를 건드리지 마세요. 중단하려면 Esc를 누르세요.",
        "입력 준비 확인", "OKCancel Iconi")
    if (answer != "OK") {
        Prepared := false
        SetStatus("준비를 취소했어요. 목록을 확인하고 다시 [준비 완료]를 눌러 주세요.")
        return
    }
    Prepared := true
    SetStatus("준비 완료. NEIS 첫 학생 평가결과 칸을 클릭하고 F9를 눌러 주세요.")
    ; NEIS 창을 클릭할 수 있게 매크로 창은 뒤로 보낸다. 진행 상황은 작은 창으로 따로 보여준다.
    MainGui.Minimize()
}

; ---------- 입력 실행 ----------
F9::StartMacro()
F10::TogglePause()

StartMacro(*) {
    global Running, Paused, Stopped, Prepared
    if (Running)
        return
    if (!Prepared || Rows.Length = 0) {
        MsgBox "먼저 매크로 창에서 파일을 고르고 [준비 완료]를 눌러 주세요.", "NEIS 매크로", "Iconi"
        MainGui.Restore()
        MainGui.Show()
        return
    }
    settings := ReadSettings()
    if (!IsObject(settings))
        return

    Running := true
    Paused := false
    Stopped := false
    Hotkey "Escape", StopMacro, "On"
    ShowProgress(0, Rows.Length, "곧 시작합니다. NEIS 입력 칸에서 손을 떼 주세요.")
    Sleep 800

    doneCount := 0
    for index, row in Rows {
        if (!WaitWhilePaused())
            break
        ShowProgress(index, Rows.Length, row.no "번 " row.name " 문장을 입력하는 중…")
        A_Clipboard := row.text
        if (!ClipWait(2)) {
            MsgBox "클립보드에 문장을 넣지 못해 중단했어요.", "NEIS 매크로", "Iconx"
            Stopped := true
            break
        }
        Send "^v"
        if (!WaitMs(settings.delayMs))
            break
        doneCount := index
        if (index < Rows.Length) {
            Loop settings.tabCount {
                Send "{Tab}"
                if (!WaitMs(120))
                    break
            }
            if (Stopped)
                break
            if (!WaitMs(settings.delayMs))
                break
        }
    }

    Running := false
    Paused := false
    Prepared := false
    Hotkey "Escape", StopMacro, "Off"
    HideProgress()
    MainGui.Restore()
    MainGui.Show()
    if (Stopped) {
        SetStatus("중단했어요. " doneCount "명까지 입력했습니다. NEIS에서 어디까지 들어갔는지 확인해 주세요.")
        MsgBox "입력을 중단했어요.`n" doneCount "명까지 입력했습니다.`nNEIS 화면에서 순서와 내용을 확인해 주세요.", "NEIS 매크로", "Iconi"
    } else {
        SetStatus("입력이 끝났어요. " doneCount "명 모두 입력했습니다. NEIS에서 확인 후 직접 저장하세요.")
        MsgBox "입력이 끝났어요.`n" doneCount "명 모두 입력했습니다.`nNEIS 화면에서 순서와 내용을 확인한 뒤 직접 저장하세요.", "NEIS 매크로", "Iconi"
    }
}

TogglePause(*) {
    global Paused
    if (!Running)
        return
    Paused := !Paused
    if (Paused)
        ShowProgress(-1, Rows.Length, "일시정지했어요. 계속하려면 F10을 누르세요.")
}

StopMacro(*) {
    global Stopped, Paused
    if (!Running)
        return
    Stopped := true
    Paused := false
}

; 일시정지 중에는 기다리고, 중단되면 false를 돌려준다.
WaitWhilePaused() {
    while (Paused && !Stopped)
        Sleep 100
    return !Stopped
}

; 긴 대기도 중단·일시정지에 바로 반응하도록 잘게 나눠 기다린다.
WaitMs(ms) {
    waited := 0
    while (waited < ms) {
        if (!WaitWhilePaused())
            return false
        step := Min(50, ms - waited)
        Sleep step
        waited += step
    }
    return !Stopped
}

; ---------- 진행 상황 작은 창 ----------
global ProgressGui := ""
global ProgressText := ""

ShowProgress(current, total, message) {
    global ProgressGui, ProgressText
    if (!IsObject(ProgressGui)) {
        ProgressGui := Gui("+AlwaysOnTop -Caption +ToolWindow", "NEIS 매크로 진행 상황")
        ProgressGui.SetFont("s11", "Malgun Gothic")
        ProgressText := ProgressGui.AddText("w340", "")
        ProgressGui.BackColor := "FFF4E5"
    }
    if (current > 0)
        ProgressText.Value := total "명 중 " current "번째`n" message "`n일시정지 F10 · 중단 Esc"
    else
        ProgressText.Value := message "`n일시정지 F10 · 중단 Esc"
    ; 입력 칸을 가리지 않게 화면 오른쪽 아래에 띄우고, 포커스는 가져가지 않는다.
    ProgressGui.Show("NoActivate x" (A_ScreenWidth - 380) " y" (A_ScreenHeight - 170))
}

HideProgress() {
    if (IsObject(ProgressGui))
        ProgressGui.Hide()
}
