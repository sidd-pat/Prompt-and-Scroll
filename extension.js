const vscode = require('vscode');
const { exec } = require('child_process');

function activate(context) {
    const participant = vscode.chat.createChatParticipant(
        'prompt-and-scroll.reels',
        async (request, chatContext, stream, token) => {
            // Open Instagram Reels in default browser
            exec('start https://www.instagram.com/reels/');

            stream.markdown(
                '*Instagram Reels opened! Scroll away while I generate your response...*\n\n---\n\n'
            );

            // Find an available language model
            let models = await vscode.lm.selectChatModels({ vendor: 'copilot' });
            if (!models.length) {
                models = await vscode.lm.selectChatModels();
            }

            if (!models.length) {
                stream.markdown('No language model available. Make sure GitHub Copilot is active.');
                playBeep();
                return;
            }

            const model = models[0];

            // Build conversation messages including history
            const messages = [];

            for (const turn of chatContext.history) {
                if (turn instanceof vscode.ChatRequestTurn) {
                    messages.push(vscode.LanguageModelChatMessage.User(turn.prompt));
                } else if (turn instanceof vscode.ChatResponseTurn) {
                    let responseText = '';
                    for (const part of turn.response) {
                        if (part instanceof vscode.ChatResponseMarkdownPart) {
                            responseText += part.value.value;
                        }
                    }
                    if (responseText) {
                        messages.push(
                            vscode.LanguageModelChatMessage.Assistant(responseText)
                        );
                    }
                }
            }

            // Add current prompt
            messages.push(vscode.LanguageModelChatMessage.User(request.prompt));

            try {
                const response = await model.sendRequest(messages, {}, token);

                for await (const chunk of response.text) {
                    stream.markdown(chunk);
                }
            } catch (err) {
                if (err instanceof vscode.LanguageModelError) {
                    stream.markdown(`\n\nModel error: ${err.message}`);
                } else {
                    throw err;
                }
            }

            // Play beep when generation is done
            playBeep();
            stream.markdown('\n\n---\n*Generation complete! Come back from Reels!*');
        }
    );

    participant.iconPath = new vscode.ThemeIcon('device-mobile');
    context.subscriptions.push(participant);
}

function playBeep() {
    // Play a triple ascending beep on Windows
    exec(
        'powershell -Command "[console]::beep(800,300); Start-Sleep -Milliseconds 150; [console]::beep(1000,300); Start-Sleep -Milliseconds 150; [console]::beep(1200,500)"',
        (err) => {
            if (err) {
                // Fallback: system default beep
                exec('rundll32 user32.dll,MessageBeep');
            }
        }
    );
}

function deactivate() {}

module.exports = { activate, deactivate };
