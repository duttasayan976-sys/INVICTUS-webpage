import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const { createServer, resolveFilePath } = require(path.join(ROOT_DIR, 'server.js'));

function runDataAndStaticAssertions() {
  const indexHtml = fs.readFileSync(path.join(ROOT_DIR, 'index.html'), 'utf8');

  // Verify consistent portal headings
  const expectedHeadings = [
    '<h2 class="portal-heading" id="heading-team-members">Team Member</h2>',
    '<h2 class="portal-heading" id="heading-team-motto">Team\'s Motto</h2>',
    '<h2 class="portal-heading" id="heading-team-vision">Team\'s Vision</h2>',
    '<h2 class="portal-heading" id="heading-team-mission">Team\'s Mission</h2>',
    '<h2 class="portal-heading" id="heading-team-mindset">Team\'s Mindset</h2>'
  ];

  for (const heading of expectedHeadings) {
    assert.ok(indexHtml.includes(heading), `Missing heading in index.html: ${heading}`);
  }

  // Verify all scripts execute cleanly and have valid syntax
  const scriptFiles = [
    'scripts/data.js',
    'scripts/portals.js',
    'scripts/navigation.js',
    'scripts/animations.js',
    'scripts/main.js'
  ];

  for (const relPath of scriptFiles) {
    const code = fs.readFileSync(path.join(ROOT_DIR, relPath), 'utf8');
    new vm.Script(code, { filename: relPath });
  }

  // Evaluate data.js in a sandboxed context and verify exact user-requested content
  const dataCode = fs.readFileSync(path.join(ROOT_DIR, 'scripts/data.js'), 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(dataCode, sandbox);
  const data = sandbox.window.INVICTUS_DATA;

  assert.equal(data.teamName, 'INVICTUS');
  assert.deepEqual(
    Array.from(data.members, (m) => `${m.order}. ${m.name}`),
    [
      '1. Jayanthi N (Captain)',
      '2. Sayan Dutta (Vice Captain)',
      '3. Hemalatha',
      '4. Prajan',
      '5. Shalini Chauhan',
      '6. Pavan Kumar',
      '7. Brindha',
      '8. Charunya'
    ]
  );

  assert.equal(data.motto, 'Too Strong to Break');
  assert.equal(
    data.vision,
    'To become a team of confident, skilled, disciplined, and future-ready individuals who continuously learn, support one another, develop our professional abilities, and turn every opportunity into a step towards success. Together, we aspire to build a brighter future through knowledge, teamwork, dedication, and personal growth.'
  );
  assert.deepEqual(Array.from(data.mission), [
    'Develop strong communication and listening skills.',
    'Understand customer needs and provide appropriate solutions.',
    'Build confidence in handling customer interactions.',
    'Learn professional call-handling techniques.',
    'Support each other and grow as a team.'
  ]);
  assert.equal(
    data.mindset,
    "We believe in growing together, learning from mistakes, accepting challenges, and supporting one another. We don't compete against each other; we compete against our previous selves. Every challenge is an opportunity to improve, every failure is a lesson, and every achievement is a victory for the entire team. We stay disciplined, positive, confident, and focused on our goals."
  );

  console.log('PASS: Static structure, script syntax, and INVICTUS content assertions passed.');
}

async function runHttpServerAssertions() {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const routes = [
      ['/', 'text/html', 'INVICTUS'],
      ['/styles/variables.css', 'text/css', '--accent-gold'],
      ['/styles/layout.css', 'text/css', '.navbar'],
      ['/styles/components.css', 'text/css', '.portal-heading'],
      ['/scripts/data.js', 'application/javascript', 'INVICTUS_DATA'],
      ['/scripts/portals.js', 'application/javascript', 'initPortals'],
      ['/assets/favicon.svg', 'image/svg+xml', '<svg']
    ];

    for (const [route, expectedMime, expectedSnippet] of routes) {
      const res = await fetch(`${baseUrl}${route}`);
      assert.equal(res.status, 200, `Expected 200 for ${route}`);
      assert.ok(
        (res.headers.get('content-type') || '').includes(expectedMime),
        `Expected MIME ${expectedMime} for ${route}`
      );
      const body = await res.text();
      assert.ok(body.includes(expectedSnippet), `Expected snippet in ${route}`);
    }

    const logoRes = await fetch(`${baseUrl}/assets/invictus-logo.jpg`);
    assert.equal(logoRes.status, 200, 'Expected 200 for /assets/invictus-logo.jpg');
    assert.ok(
      (logoRes.headers.get('content-type') || '').includes('image/jpeg'),
      'Expected image/jpeg MIME for /assets/invictus-logo.jpg'
    );
    const logoBytes = await logoRes.arrayBuffer();
    assert.ok(logoBytes.byteLength > 10000, 'Expected non-empty logo image bytes');

    const notFound = await fetch(`${baseUrl}/non-existent-page.html`);
    assert.equal(notFound.status, 404, 'Expected 404 for missing route');

    assert.equal(resolveFilePath('/../package.json'), null, 'Expected resolveFilePath to block traversal');
    assert.equal(resolveFilePath('/../../etc/passwd'), null, 'Expected resolveFilePath to block deep traversal');

    console.log('PASS: Local HTTP server routing, MIME types, and security checks passed.');
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

await runDataAndStaticAssertions();
await runHttpServerAssertions();
console.log('ALL VERIFICATION CHECKS PASSED.');
