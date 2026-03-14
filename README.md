# Prompt and Scroll

Type a prompt, scroll reels, come back when it beeps.

## What it does

Use `@reels` in Copilot Chat. When you send a prompt, it opens Instagram Reels in your browser automatically. When Copilot is done generating, it plays 3 beeps so you know to come back.

That's it.

## Requirements

- VS Code v1.93.0+
- GitHub Copilot extension
- Windows only (uses PowerShell for beep and `start` to open browser)

## Build and Install

```bash
git clone https://github.com/sidd-pat/Prompt-and-Scroll.git
cd Prompt-and-Scroll
npx @vscode/vsce package --allow-missing-repository
code --install-extension prompt-and-scroll-0.0.1.vsix
```

## Usage

Open Copilot Chat and type `@reels` followed by your prompt:

```
@reels <prompt>
```

Reels opens. You scroll. It beeps when done.