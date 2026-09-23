/**
 * @name Symbol Complete
 * @author Steven O'Riley
 * @desc Automatically replaces patterns at the cursor with specified symbols
 */
const vscode = require('vscode');
const { buildPatterns, findReplacement } = require('./lib/matcher');

let just_replaced = [];
let patterns = [];

function readConfig() {
    const config = vscode.workspace.getConfiguration("symbol-complete");
    patterns = buildPatterns({
        symbols: config.get("symbols", {}) || {},
        replacements: config.get("replacements", {}) || {},
        startSymbol: config.get("startSymbol", "|"),
        endSymbol: config.get("endSymbol", "|")
    });
}

function activate(context) {
    readConfig();
    context.subscriptions.push(vscode.window.onDidChangeTextEditorSelection(e => update(e && e.textEditor)));
    context.subscriptions.push(vscode.workspace.onDidChangeConfiguration(e => {
        if (!e || e.affectsConfiguration("symbol-complete")) readConfig();
    }));
}

function update(editor) {
    editor = editor || vscode.window.activeTextEditor;
    if (!editor || patterns.length === 0) return;
    let document = editor.document;
    let changes = [];
    let selections = editor.selections;

    while (just_replaced.length > selections.length) just_replaced.pop();

    for (let index = 0; index < selections.length; index++) {
        let selection = selections[index];
        if (!selection.isEmpty) continue;

        let line = document.lineAt(selection.start).text;
        let line_to_cursor = line.substring(0, selection.start.character);
        let hit = findReplacement(line_to_cursor, patterns);
        if (hit) changes.push([index, hit.matched, selection.end.line, selection.end.character, hit.replacement]);
    }

    if (changes.length === 0) return;

    // apply bottom-most change first so earlier positions stay valid
    changes.sort((a, b) => (b[2] - a[2]) || (b[3] - a[3]));

    editor.edit(function(edit) {
        changes.forEach(change => {
            let jr = just_replaced[change[0]];

            just_replaced[change[0]] = [change[2], change[3]];
            if (jr && jr[0] == change[2] && jr[1] == change[3]) return (just_replaced[change[0]] = undefined);

            let replacement = change[4];
            let range = new vscode.Selection(change[2], change[3] - change[1].length, change[2], change[3]);
            edit.replace(range, "");

            let beginning = editor.selections[change[0]].end;
            edit.insert(beginning, replacement);
        });
    });
}
exports.activate = activate;

function deactivate() {}
exports.deactivate = deactivate;
