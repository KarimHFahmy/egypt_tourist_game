// Pass 1: prefix every untagged template literal containing Arabic with `tx` (tagged template).
// Pass 2 (extract): list unique Arabic string literals + template keys ({0},{1}…) with numbers.
const acorn = require('acorn'), walk = require('acorn-walk'), fs = require('fs'), path = require('path');
const AR = /[\u0600-\u06FF]/;
const [,, mode, ...files] = process.argv;
const keys = new Map();
for (const f of files) {
  let src = fs.readFileSync(f, 'utf8');
  const ast = acorn.parse(src, { ecmaVersion: 2022, sourceType: 'script' });
  const inserts = [];
  walk.fullAncestor(ast, (node, ancestors) => {
    if (node.type === 'TemplateLiteral') {
      const parent = ancestors[ancestors.length - 2];
      const cooked = node.quasis.map(q => q.value.cooked);
      if (!cooked.some(s => AR.test(s))) return;
      const tagged = parent && parent.type === 'TaggedTemplateExpression' && parent.quasi === node;
      if (!tagged) inserts.push(node.start);
      const key = cooked.map((s, i) => s + (i < cooked.length - 1 ? `{${i}}` : '')).join('');
      if (!keys.has(key)) keys.set(key, path.basename(f));
    } else if (node.type === 'Literal' && typeof node.value === 'string' && AR.test(node.value)) {
      if (!keys.has(node.value)) keys.set(node.value, path.basename(f));
    }
  });
  if (mode === 'tag' && inserts.length) {
    inserts.sort((a, b) => b - a);
    for (const p of inserts) src = src.slice(0, p) + 'tx' + src.slice(p);
    fs.writeFileSync(f, src);
    console.log(f, 'tagged', inserts.length);
  }
}
if (mode === 'extract') {
  const out = [...keys.entries()].map(([k, f], i) => ({ n: i + 1, f, k }));
  fs.writeFileSync('keys.json', JSON.stringify(out, null, 0));
  // human-readable numbered list per file (newlines escaped)
  for (const file of new Set(out.map(o => o.f))) fs.writeFileSync('ar_' + file + '.txt', out.filter(o => o.f === file).map(o => o.n + '\t' + o.k.replace(/\n/g, '\\n')).join('\n'));
  console.log('unique keys', out.length);
}
