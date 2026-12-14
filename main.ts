// Fastest Top-10 Word Frequency Sprint in Node
// Input: the sole file in /input (<id>.in), ASCII lowercase letters and
// whitespace only. Output: /output/<id>.out with the ten most frequent
// words, one "<word> <count>" per line, count descending, ties in
// ascending byte (lexicographic) order. Falls back to stdin/stdout when
// /input holds no .in file (sample self-check mode).
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

function solve(buf) {
  // latin1 keeps a 1:1 byte-to-code-unit mapping, so slices are exact words.
  const s = buf.toString('latin1');
  const n = s.length;
  // Map (not a plain object) so words like "constructor" cannot collide
  // with Object.prototype keys and corrupt the counts.
  const counts = new Map();
  let i = 0;
  while (i < n) {
    // Skip whitespace (anything that is not a lowercase letter).
    while (i < n) {
      const c = s.charCodeAt(i);
      if (c >= 97 && c <= 122) break;
      i++;
    }
    if (i >= n) break;
    const start = i;
    i++;
    while (i < n) {
      const c = s.charCodeAt(i);
      if (c < 97 || c > 122) break;
      i++;
    }
    const word = s.slice(start, i);
    const prev = counts.get(word);
    counts.set(word, prev === undefined ? 1 : prev + 1);
  }

  // Keep only the best ten: higher count wins, ties go to the smaller word.
  const top = []; // entries [word, count]
  let worst = -1; // index of the weakest entry in top
  const weaker = (a, b) =>
    a[1] < b[1] || (a[1] === b[1] && a[0] > b[0]);
  const refreshWorst = () => {
    worst = 0;
    for (let k = 1; k < top.length; k++) {
      if (weaker(top[k], top[worst])) worst = k;
    }
  };
  for (const entry of counts) {
    if (top.length < 10) {
      top.push(entry);
      if (top.length === 10) refreshWorst();
    } else if (weaker(top[worst], entry)) {
      top[worst] = entry;
      refreshWorst();
    }
  }
  top.sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  let out = '';
  for (const [word, count] of top) out += word + ' ' + count + '\n';
  return out;
}

let inputName = null;
try {
  for (const name of readdirSync('/input')) {
    if (name.endsWith('.in')) { inputName = name; break; }
  }
} catch {
  inputName = null;
}

if (inputName !== null) {
  const buf = readFileSync('/input/' + inputName);
  mkdirSync('/output', { recursive: true });
  writeFileSync('/output/' + inputName.slice(0, -3) + '.out', solve(buf));
} else {
  const buf = readFileSync(0);
  process.stdout.write(solve(buf));
}
