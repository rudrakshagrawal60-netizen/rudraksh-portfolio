import test from 'node:test';
import assert from 'node:assert/strict';
import { dataset, trainModel, runQuery, mockRequest, reportPDF, projects, releases, roadmap } from '../developer-lab-core.mjs';

test('synthetic model is reproducible with a separate holdout', () => {
  const a = trainModel(200, 0.1, 0.5), b = trainModel(200, 0.1, 0.5);
  assert.equal(dataset.length, a.trainCount + a.testCount);
  assert.equal(a.testCount, 24);
  assert.equal(a.weight, b.weight);
  assert.ok(a.accuracy >= 0 && a.accuracy <= 1);
  assert.ok(a.predict(9).probability > a.predict(1).probability);
});
test('SQL subset filters, sorts, selects and limits', () => {
  assert.deepEqual(runQuery('SELECT name, price FROM products WHERE price > 500 ORDER BY price DESC LIMIT 1'),
    [{ name: 'Device', price: 1499 }]);
  assert.equal(runQuery('SELECT * FROM orders LIMIT 2').length, 2);
  assert.throws(() => runQuery('DELETE FROM products'));
  assert.throws(() => runQuery('SELECT password FROM products'));
  assert.throws(() => runQuery('SELECT * FROM products; DROP TABLE products'));
});
test('API examples return meaningful status codes', () => {
  assert.equal(mockRequest('GET', '/products').status, 200);
  assert.equal(mockRequest('POST', '/orders', { product_id: 1, quantity: 2 }).status, 201);
  assert.equal(mockRequest('POST', '/orders', { product_id: 1, quantity: -1 }).status, 400);
  assert.equal(mockRequest('GET', '/unknown').status, 404);
});
test('PDF has valid byte offsets and escaped text', () => {
  const pdf = reportPDF(['Project (test)', 'Stack: JS']);
  assert.ok(pdf.startsWith('%PDF-1.4'));
  const offset = Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.equal(pdf.slice(offset, offset + 4), 'xref');
  assert.ok(pdf.includes('Project \\(test\\)'));
  assert.equal(Buffer.byteLength(pdf), pdf.length);
});
test('editable documentation and roadmap exist', () => {
  assert.ok(projects.every(p => p.name && p.stack.length && p.limitations));
  assert.ok(releases.length && roadmap.length);
});
