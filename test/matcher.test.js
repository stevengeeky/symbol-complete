const test = require('node:test');
const assert = require('node:assert/strict');
const { escapeRegex, buildPatterns, findReplacement } = require('../lib/matcher');
const pkg = require('../package.json');

const defaults = () => pkg.contributes.configuration.properties['symbol-complete.symbols'].default;

test('default start/end symbols keep the old |-->| behaviour', () => {
    const p = buildPatterns({ symbols: defaults() });
    assert.deepEqual(findReplacement('x |-->|', p), { matched: '|-->|', replacement: '⟶' });
    assert.deepEqual(findReplacement('|lambda|', p), { matched: '|lambda|', replacement: 'λ' });
    assert.deepEqual(findReplacement('|sigma*|', p), { matched: '|sigma*|', replacement: 'ς' });
    assert.deepEqual(findReplacement('|in|', p), { matched: '|in|', replacement: '∃' });
    assert.equal(findReplacement('|lambda', p), null);
    assert.equal(findReplacement('|lambda| ', p), null);
});

test('issue #4: .-->. works with startSymbol/endSymbol set to "."', () => {
    const p = buildPatterns({ symbols: defaults(), startSymbol: '.', endSymbol: '.' });
    assert.deepEqual(findReplacement('foo .-->.', p), { matched: '.-->.', replacement: '⟶' });
    assert.deepEqual(findReplacement('.alpha.', p), { matched: '.alpha.', replacement: 'α' });
    assert.equal(findReplacement('|-->|', p), null, 'the old delimiter no longer fires');
});

test('the delimiter is a literal, not a regex: "." must not match any character', () => {
    const p = buildPatterns({ symbols: { alpha: 'α' }, startSymbol: '.', endSymbol: '.' });
    assert.equal(findReplacement('xalphay', p), null);
    assert.equal(findReplacement('.alphay', p), null);
    assert.deepEqual(findReplacement('.alpha.', p), { matched: '.alpha.', replacement: 'α' });
});

test('start and end may differ and may be several characters', () => {
    const p = buildPatterns({ symbols: { '\\-\\-\\>': '⟶' }, startSymbol: '<<', endSymbol: '>>' });
    assert.deepEqual(findReplacement('a <<-->>>', p), { matched: '<<-->>>', replacement: '⟶' });
    assert.equal(findReplacement('<<-->', p), null);
});

test('every regex metacharacter is escaped', () => {
    for (const ch of '.*+?^${}()|[]\\/-') {
        assert.ok(new RegExp('^' + escapeRegex(ch) + '$').test(ch), `escapes ${ch}`);
        assert.equal(new RegExp('^' + escapeRegex(ch) + '$').test('q'), false, `does not widen ${ch}`);
    }
});

test('the longest match wins when patterns overlap (||->| is ↦, not →)', () => {
    const p = buildPatterns({ symbols: defaults() });
    assert.deepEqual(findReplacement('||->|', p), { matched: '||->|', replacement: '↦' });
    assert.deepEqual(findReplacement('|->|', p), { matched: '|->|', replacement: '→' });
});

test('raw "replacements" patterns are matched as-is, unaffected by the delimiters', () => {
    const p = buildPatterns({ replacements: { '\\.\\.\\.': '…', '\\|lambda\\|': 'λ' }, startSymbol: '.', endSymbol: '.' });
    assert.deepEqual(findReplacement('wait...', p), { matched: '...', replacement: '…' });
    assert.deepEqual(findReplacement('|lambda|', p), { matched: '|lambda|', replacement: 'λ' });
});

test('an invalid user pattern is skipped instead of breaking the rest', () => {
    const p = buildPatterns({ symbols: { 'alpha': 'α' }, replacements: { '(': 'x' } });
    assert.equal(p.length, 1);
    assert.deepEqual(findReplacement('|alpha|', p), { matched: '|alpha|', replacement: 'α' });
});
