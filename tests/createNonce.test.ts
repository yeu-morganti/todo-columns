import assert from 'node:assert/strict';
import { createNonce } from '../src/shared/random';

type TestCase = {
  name: string;
  fn: () => void | Promise<void>;
};

const tests: TestCase[] = [
  {
    name: 'returns a string with the requested length',
    fn: () => {
      const nonce = createNonce(24);
      assert.equal(typeof nonce, 'string');
      assert.equal(nonce.length, 24);
    },
  },
  {
    name: 'produces different values across calls',
    fn: () => {
      const first = createNonce();
      const second = createNonce();
      assert.notEqual(first, second);
    },
  },
];

async function runTests() {
  let failures = 0;

  for (const test of tests) {
    try {
      await test.fn();
      console.log(`✅ ${test.name}`);
    } catch (error) {
      failures += 1;
      console.error(`❌ ${test.name}`);
      console.error(error instanceof Error ? error.stack : error);
    }
  }

  if (failures > 0) {
    console.error(`\n${failures} test(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log(`\nAll ${tests.length} test(s) passed.`);
  }
}

void runTests();
