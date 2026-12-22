'use strict';
async function runChecks() {
  let passed = 0;
  function equal(a, b) {
    if (JSON.stringify(a) !== JSON.stringify(b))
      throw Error(JSON.stringify(a) + ' !== ' + JSON.stringify(b));
    passed++;
  }
  function fails(fn) {
    try {
      fn();
    } catch {
      passed++;
      return;
    }
    throw Error('Expected rejection');
  }
  const { rows } = TableKit.parse('a\tb\r\nAb\t10\r\nA\t-2\r\nB\t0,5\n');
  equal(TableKit.filter(rows, '10 AB').length, 1);
  equal(
    TableKit.filter(rows, '', 1).map((r) => r[1]),
    ['-2', '0,5', '10'],
  );
  equal(rows[0][1], '10');
  equal(TableKit.filter(rows, '', 1, -1)[0][1], '10');
  equal(TableKit.tsv([[' =1', '-2', '@a']]), "' =1\t-2\t'@a");
  fails(() => TableKit.parse('X\tX\na\tb'));
  fails(() => TableKit.parse('a\tb\n1'));
  fails(() => TableKit.parse('Name'));
  equal(jQuery('<div>').tableKit('a\n<img>').find('img').length, 0);

  warn('PASS ' + passed);
}
runChecks().catch((e) => warn('FAIL ' + e.message));
