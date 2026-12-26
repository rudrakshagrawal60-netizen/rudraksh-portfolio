import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCSV, importCSV } from '../linkedin-import.mjs';
test('CSV handles quoted commas, newlines and escaped quotes', () => {
  assert.deepEqual(parseCSV('Title,Description\r\nEngineer,"Build, test\nwith ""care"""'),
    [['Title', 'Description'], ['Engineer', 'Build, test\nwith "care"']]);
  assert.throws(() => parseCSV('Name\n"unterminated'));
});
test('imports only supported fields and categories', () => {
  const data = importCSV('Positions.csv', 'Title,Company Name,Started On,Description\nEngineer,Example,2025,Build apps');
  assert.equal(data.items[0].organization, 'Example');
  assert.equal(data.items[0].dates, '2025');
  assert.deepEqual(importCSV('Skills.csv', 'Name\nPython').items, [{ title: 'Python' }]);
  assert.equal(importCSV('Connections.csv', 'Name\nOther'), null);
});
