import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const blueprintPath = path.resolve(process.cwd(), 'firebase-blueprint.json');

test('firestore.rules enforces Eight Pillars and Dirty Dozen invariants', () => {
  const rules = fs.readFileSync(rulesPath, 'utf8');
  const blueprint = JSON.parse(fs.readFileSync(blueprintPath, 'utf8'));

  // 1. Default deny catch-all at root
  assert.match(rules, /match \/\{document=\*\*\} \{\s*allow read, write: if false;/);

  // 2. Verified email requirement + bootstrapped owner email
  assert.match(rules, /request\.auth\.token\.email_verified == true/);
  assert.match(rules, /ff01611165083@gmail\.com/);

  // 3. Path variable hardening
  assert.match(rules, /function isValidId\(id\)/);

  // 4. Every collection in blueprint has an explicit match block
  for (const collectionPath of Object.keys(blueprint.firestore)) {
    const rootSegment = collectionPath.split('/')[1];
    assert.ok(
      rules.includes(`match /${rootSegment}/`),
      `Missing match block for collection ${rootSegment}`
    );
  }

  // 5. Validation helpers + server timestamps + PII isolation on inquiries
  assert.match(rules, /function isValidPortfolioConfig\(data\)/);
  assert.match(rules, /function isValidInquiry\(data\)/);
  assert.match(rules, /incoming\(\)\.updatedAt == request\.time/);
  assert.match(rules, /incoming\(\)\.createdAt == request\.time/);
  assert.match(rules, /allow read: if isAdmin\(\)/);
  assert.match(rules, /allow delete: if isAdmin\(\)/);
});
