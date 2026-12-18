# Cite with Omit Author (Zotero for Word and LibreOffice)

A keyboard shortcut that opens Zotero's normal citation box with **"Omit Author" already ticked** for every item you add.

Useful when you write the author's name yourself, e.g. "Smith (2020) argues…".

## What it does

- Opens the usual Zotero search box. Every item you add has "Omit Author" ticked. You can still untick it for one item by clicking its bubble.
- If the cursor is in an existing citation, only the items you add get it. Items already in the citation stay as they are.
- Zotero's normal "Add/Edit Citation" is unchanged, so you can keep one shortcut for normal citations and another for this one.

## Requirements

- Zotero 8 or later
- One of:
  - **Word for Mac** or **Word for Windows**, with the Zotero Word plugin installed
  - **LibreOffice** (Windows, Mac or Linux), with the Zotero LibreOffice plugin installed

## Installation

### 1. Install the Zotero plugin (everyone)

1. Download [cite-omit-author.xpi](cite-omit-author.xpi?raw=true).
2. In Zotero: **Tools → Plugins →** gear icon **→ Install Plugin From File…** and choose the file.

### 2. Add the macro

#### Word (Mac and Windows)

1. Open the Visual Basic Editor:
   - Mac: **Tools → Macro → Visual Basic Editor**
   - Windows: **Alt+F11** (or **Developer → Visual Basic**)
2. In the project list on the left, select **Normal**.
3. **Insert → Module**, paste the code below, then save (**⌘S** / **Ctrl+S**).

```vba
Sub CiteOmitAuthor()
#If Mac Then
    On Error GoTo unqualified
    Application.Run "ZoteroTemplate.Zotero.CallZotero", "addEditCitationOmitAuthor"
    Exit Sub
unqualified:
    On Error GoTo 0
    Application.Run "CallZotero", "addEditCitationOmitAuthor"
#Else
    Application.Run "ZoteroCommand", "addEditCitationOmitAuthor", True
#End If
End Sub
```

Instead of pasting, you can also download [CiteOmitAuthor.bas](macros/CiteOmitAuthor.bas?raw=true), select **Normal**, and use **File → Import File…** in the Visual Basic Editor.

#### LibreOffice

1. **Tools → Macros → Edit Macros…**
2. Under **My Macros & Dialogs → Standard**, open **Module1** (create it if it doesn't exist).
3. Paste the code below, then save.

```basic
Sub CiteOmitAuthor()
	createUnoService("org.zotero.integration.ooo.ZoteroOpenOfficeIntegration").trigger("addEditCitationOmitAuthor")
End Sub
```

### 3. Assign a keyboard shortcut

- **Word for Mac:** **Tools → Customize Keyboard…** → Categories: **Macros** → select **CiteOmitAuthor** → click in **Press new keyboard shortcut** → press your shortcut → **Assign** → **OK**.
- **Word for Windows:** **File → Options → Customize Ribbon → Keyboard shortcuts: Customize…** → Categories: **Macros** → select **CiteOmitAuthor** → click in **Press new shortcut key** → press your shortcut → **Assign** → **Close**.
- **LibreOffice:** **Tools → Customize… → Keyboard** tab → Category: **LibreOffice Macros → My Macros → Standard → Module1** → Function: **CiteOmitAuthor** → pick a key in **Shortcut Keys** → **Assign** (called **Modify** in older versions) → **OK**.

Example setup (Word for Mac):

| Shortcut | Macro | What it does |
|---|---|---|
| ⌘↑ | ZoteroAddEditCitation | Normal citation |
| ⌘↓ | CiteOmitAuthor | Citation with Omit Author ticked |
| ⌘← | ZoteroAddEditBibliography | Add/edit bibliography |
| ⌘→ | ZoteroRefresh | Refresh citations |

These replace Word's own shortcuts for those keys (for example, ⌘← normally jumps to the start of the line).

## How it works

Zotero's buttons and macros in Word and LibreOffice don't do the work themselves. Each one sends a command to Zotero, which then opens its dialog. For example, `ZoteroAddEditCitation` sends `addEditCitation`.

- **The plugin** adds one new command, `addEditCitationOmitAuthor`. It opens the same dialog and ticks "Omit Author" for each item you add.
- **The macro** sends that command through Zotero's own add-in for your word processor, exactly as Zotero's own buttons do.

## Limitations

- Word for Windows and LibreOffice haven't been tested yet. They use the same mechanism as Word for Mac. Reports welcome.
- LibreOffice on Windows: Zotero's add-in only brings Zotero to the front for its own commands, so the dialog may open behind the LibreOffice window.
- Unofficial: the plugin relies on how Zotero's citation dialog works internally, so a Zotero update could stop the box from being pre-ticked.
- Google Docs isn't supported.

## Uninstall

- Zotero: **Tools → Plugins →** Cite with Omit Author **→ Remove**.
- Word: in the Visual Basic Editor, delete the module containing `CiteOmitAuthor` from **Normal**, and remove its shortcut.
- LibreOffice: delete `CiteOmitAuthor` from **My Macros → Standard → Module1**, and remove its shortcut.

## Credits

Idea: [Gaultier-L](https://github.com/Gaultier-L). Code and documentation written by [Claude](https://claude.ai) (Anthropic).
