# QuicklyNewChat

[中文](#中文) · [English](#english)

A mod for **Claude Code Desktop** (the Code tab): select text in a conversation, right-click it, and open a new chat with that text.

![Right-click menu](docs/menu.svg)

![Settings panel](docs/panel.svg)

---

## 中文

**QuicklyNewChat** 是 Claude Code Desktop（Code 分頁）的 MOD。在對話紀錄裡選取一段文字、按右鍵，就能用這段文字開一個新對話。

### 功能

右鍵選單會多出兩個選項：

| 選項 | 效果 |
| --- | --- |
| **開新對話** | 不跳出任何視窗，直接用目前對話的資料夾與模型開新對話。只有選取文字時才會出現。 |
| **開新對話（設定…）** | 先跳出面板，讓你修改內容、選擇環境與模型，再開新對話。 |

面板裡可以選的項目：

- **環境**：目前資料夾、你在 App 裡存好的環境、最近用過的資料夾、SSH 連線，以及可用的雲端環境。
- **模型**：預設（同目前對話）、Opus、Sonnet、Haiku、Fable。

也可以在輸入框打 `/new-chat` 開啟同一個面板。

開出的新對話會放在側邊欄的最上層，不會一層層巢狀在原本的對話底下。

### 安裝

在終端機的 Claude Code 提示列輸入：

```
/plugin install quickly-new-chat --marketplace CodeGtang/QuicklyNewChat
```

接著按 `y` 加入 marketplace，再選擇安裝範圍（建議選 user）。

或從 shell 安裝：

```
claude plugin install quickly-new-chat --marketplace CodeGtang/QuicklyNewChat
```

如果 PowerShell 找不到 `claude`，可以改用桌面 App 內附的 Claude Code（版本資料夾名稱可能不同）：

```powershell
& "$env:APPDATA\Claude\claude-code\<版本>\<編號>\claude.exe" plugin install quickly-new-chat --marketplace CodeGtang/QuicklyNewChat
```

安裝後，**之後開的新對話**都會自動載入；已開著的對話要重新開才會生效。

### 查看與管理

這個 MOD 是用指令安裝的，**不會**出現在 App 的「外掛程式」頁面。請用以下指令查看或管理：

```
claude plugin list
claude plugin disable quickly-new-chat@quickly-new-chat
claude plugin uninstall quickly-new-chat@quickly-new-chat
```

### 限制

- 只在桌面 App 的**對話紀錄區**按右鍵有效；輸入框等其他地方不會出現選項。
- 只抓得到**目前選取的文字**，讀不到剪貼簿。
- 新對話的模型不能比目前對話的模型強，選了也會被忽略。
- 雲端與 SSH 會用該處的預設模型，模型選項對它們無效。

---

## English

**QuicklyNewChat** is a mod for Claude Code Desktop (the Code tab). Select text in a conversation, right-click it, and open a new chat with that text.

### Features

Two rows are added to the right-click menu:

| Row | What it does |
| --- | --- |
| **開新對話** (New chat) | Opens a new chat right away, in the same folder and with the same model as the current one. Shown only when text is selected. |
| **開新對話（設定…）** (New chat, with settings) | Opens a panel where you can edit the text and pick the place and model first. |

The panel offers:

- **Place**: the current folder, environments you saved in the app, recent folders, SSH connections, and any cloud environment that is available.
- **Model**: default (same as the current chat), Opus, Sonnet, Haiku, Fable.

You can also type `/new-chat` to open the same panel.

New chats are placed at the top level of the sidebar instead of nesting under the chat they came from.

### Install

At the Claude Code prompt in a terminal:

```
/plugin install quickly-new-chat --marketplace CodeGtang/QuicklyNewChat
```

Then answer `y` to add the marketplace and pick a scope (user is recommended).

Or from a shell:

```
claude plugin install quickly-new-chat --marketplace CodeGtang/QuicklyNewChat
```

If PowerShell cannot find `claude`, use the copy that ships with the desktop app (the version folder names may differ):

```powershell
& "$env:APPDATA\Claude\claude-code\<version>\<id>\claude.exe" plugin install quickly-new-chat --marketplace CodeGtang/QuicklyNewChat
```

Once installed, every chat you open afterwards loads it; chats already open need to be reopened.

### Check and manage

Installed from the command line, the mod does **not** show on the app's Plugins page. Use these commands instead:

```
claude plugin list
claude plugin disable quickly-new-chat@quickly-new-chat
claude plugin uninstall quickly-new-chat@quickly-new-chat
```

### Limits

- Works only when you right-click in the **transcript** of the desktop app, not in the prompt box or elsewhere.
- Uses the **current selection** only; it does not read the clipboard.
- A new chat cannot use a stronger model than the current one; a stronger pick is ignored.
- Cloud and SSH sessions use that place's default model; the model pick does not apply to them.

---

## 授權 / License

MIT，詳見 [LICENSE](LICENSE)。 · MIT, see [LICENSE](LICENSE).
