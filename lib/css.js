// Converts an inline CSS string ("a-b:1px;c:d") into a React style object.
// Lets us keep the original site's inline styles exactly as written.
export function s(str) {
  const out = {};
  str.split(';').forEach((decl) => {
    const i = decl.indexOf(':');
    if (i < 0) return;
    const key = decl.slice(0, i).trim();
    const val = decl.slice(i + 1).trim();
    if (!key) return;
    out[key.startsWith('--') ? key : key.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = val;
  });
  return out;
}
