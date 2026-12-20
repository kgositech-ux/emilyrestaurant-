import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const rulesSource = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');
const blueprint = JSON.parse(fs.readFileSync(new URL('./firebase-blueprint.json', import.meta.url), 'utf8'));

test('firestore.rules enforces Eight Pillars and covers all blueprint collections', () => {
  assert.match(rulesSource, /rules_version\s*=\s*'2';/);
  assert.match(rulesSource, /match \/\{document=\*\*\} \{\s*allow read, write: if false;\s*\}/);
  assert.match(rulesSource, /request\.auth\.token\.email_verified == true/);
  assert.match(rulesSource, /howardmagan33@gmail\.com/);
  assert.match(rulesSource, /isValidId\(/);
  assert.match(rulesSource, /affectedKeys\(\)\.hasOnly\(/);

  // Every top-level collection in firebase-blueprint.json has a matching rules block
  for (const pathKey of Object.keys(blueprint.firestore)) {
    const collectionName = pathKey.split('/').filter(Boolean)[0];
    assert.ok(
      rulesSource.includes(`match /${collectionName}/`),
      `Missing match block for collection ${collectionName}`
    );
  }
});

test('blueprint schema constants synchronize with firestore.rules limits', () => {
  const leadProps = blueprint.entities.Lead.properties;
  assert.equal(leadProps.name.maxLength, 120);
  assert.equal(leadProps.phone.maxLength, 30);
  assert.equal(leadProps.email.maxLength, 254);
  assert.match(rulesSource, /data\.name\.size\(\) <= 120/);
  assert.match(rulesSource, /data\.phone\.size\(\) <= 30/);
  assert.match(rulesSource, /val\.size\(\) <= 254/);
});
