/**
 * Pure matching logic for Symbol Complete. No vscode dependency so it can be
 * unit tested with plain node.
 */

/** Escape a literal string for use inside a RegExp. */
function escapeRegex(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\\/-]/g, '\\$&');
}

/**
 * Build the list of {regex, replacement} pairs.
 *
 * - `symbols`: inner regex pattern -> replacement, wrapped in the configured
 *   start/end symbols (e.g. "alpha" with "|"/"|" matches "|alpha|").
 * - `replacements`: raw regex pattern -> replacement, used as-is (legacy /
 *   delimiter-free patterns).
 * Every pattern is anchored to the end of the text before the cursor.
 */
function buildPatterns({ symbols = {}, replacements = {}, startSymbol = '|', endSymbol = '|' } = {}) {
    const start = escapeRegex(startSymbol == null ? '|' : startSymbol);
    const end = escapeRegex(endSymbol == null ? '|' : endSymbol);
    const out = [];
    const add = (source, replacement) => {
        try {
            out.push({ regex: new RegExp(source.endsWith('$') ? source : source + '$'), replacement: String(replacement) });
        } catch (e) {
            // an invalid user pattern must not take the whole extension down
        }
    };
    for (const inner of Object.keys(symbols)) add(start + inner + end, symbols[inner]);
    for (const raw of Object.keys(replacements)) add(raw, replacements[raw]);
    return out;
}

/**
 * Find the replacement for the text before the cursor.
 * Returns { matched, replacement } for the longest matching pattern, or null.
 */
function findReplacement(lineToCursor, patterns) {
    let best = null;
    for (const p of patterns) {
        const m = p.regex.exec(lineToCursor);
        if (!m || m[0].length === 0) continue;
        if (!best || m[0].length > best.matched.length) best = { matched: m[0], replacement: p.replacement };
    }
    return best;
}

module.exports = { escapeRegex, buildPatterns, findReplacement };
