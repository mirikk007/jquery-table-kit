'use strict';
const TableKit = (() => {
  function parse(text) {
    if (text.length > 2000000) throw Error('Слишком много данных');
    const lines = text
      .replace(/^\uFEFF/, '')
      .replace(/[\r\n]+$/, '')
      .split(/\r\n?|\n/);
    const header = lines.shift().split('\t');
    if (header.length > 60 || header.some((x) => !x.trim()) || new Set(header).size < header.length)
      throw Error('Нужны уникальные заголовки для 1–60 колонок');
    if (lines.length > 10000 || !lines.length) throw Error('Нужно от 1 до 10 000 строк данных');
    const rows = lines.map((s, i) => {
      const row = s.split('\t');
      if (row.length !== header.length) throw Error('Проверьте число столбцов в строке ' + (i + 2));
      return row;
    });
    return { header, rows };
  }
  const collator = new Intl.Collator('ru', { numeric: true, sensitivity: 'base' });
  function filter(rows, query, column = -1, order = 1) {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const result = rows.filter((row) => {
      const line = row.join(' ').toLowerCase();
      return words.every((word) => line.includes(word));
    });
    if (column < 0) return result;
    const numeric = result.every((r) => /^[+-]?\d+(?:[.,]\d+)?$/.test(r[column].trim()));
    const number = (s) => Number(s.replace(',', '.'));
    return result.sort(
      (a, b) =>
        order *
        (numeric ? number(a[column]) - number(b[column]) : collator.compare(a[column], b[column])),
    );
  }
  function tsv(rows) {
    return rows
      .map((row) =>
        row
          .map((s) =>
            /^[\s\u0000-\u001f]*[=+@\-＝＋＠－]/u.test(s) && !/^-\d+(?:[.,]\d+)?$/.test(s)
              ? "'" + s
              : s,
          )
          .join('\t'),
      )
      .join('\r\n');
  }
  return { parse, filter, tsv };
})();
(function ($) {
  $.fn.tableKit = function (text, { size = 5 } = {}) {
    const { header, rows } = TableKit.parse(text);
    if (![5, 10, 25, 50].includes(size))
      throw Error('Размер страницы должен быть 5, 10, 25 или 50');
    const initialSize = size;
    return this.each(function () {
      let size = initialSize;
      const root = $(this).empty();
      let page = 0,
        column = -1,
        order = 1,
        matched;
      const button = (label) => $('<button type="button">').text(label);
      const search = $(
        '<input type="search" placeholder="Поиск по всем столбцам" aria-label="Поиск" maxlength="150">',
      );
      const count = $('<strong class="note" aria-live="polite">'),
        save = button('Скачать TSV');
      const table = $('<table>'),
        head = $('<tr>'),
        body = $('<tbody>');
      const prev = button('← Назад').addClass('soft'),
        next = button('Далее →').addClass('soft'),
        position = $('<small>');
      const sizes = $('<select aria-label="Строк на странице">');
      for (const n of [5, 10, 25, 50]) sizes.append(new Option(n + ' строк', n));
      sizes.val(size);
      root.append(
        $('<div class="line">').append(search, count, save),
        $('<div class="scroll">').append(table.append($('<thead>').append(head), body)),
        $('<div class="line">').append(
          sizes,
          $('<div class="group">').append(prev, position, next),
        ),
      );
      const cells = header.map((name, i) => {
        const cell = $('<th scope="col">').appendTo(head);
        button(name)
          .addClass('sort')
          .appendTo(cell)
          .on('click', () => {
            order = column === i ? -order : 1;
            column = i;
            refresh();
          });
        return cell;
      });
      function render() {
        body.empty();
        for (const row of matched.slice(page * size, (page + 1) * size)) {
          const tr = $('<tr>').appendTo(body);
          for (const value of row) $('<td>').text(value).appendTo(tr);
        }
        position.text(
          matched.length ? page + 1 + ' / ' + Math.ceil(matched.length / size) : 'Нет совпадений',
        );
        prev.prop('disabled', page === 0);
        next.prop('disabled', (page + 1) * size >= matched.length);
      }
      function refresh() {
        page = 0;
        matched = TableKit.filter(rows, search.val(), column, order);
        count.text(matched.length + ' из ' + rows.length);
        save.prop('disabled', !matched.length);
        cells.forEach((cell, i) =>
          cell
            .attr('aria-sort', column !== i ? 'none' : order === 1 ? 'ascending' : 'descending')
            .find('button')
            .text(header[i] + (column !== i ? ' ↕' : order === 1 ? ' ↑' : ' ↓')),
        );
        render();
      }
      prev.on('click', () => {
        page--;
        render();
      });
      next.on('click', () => {
        page++;
        render();
      });
      sizes.on('change', () => {
        size = +sizes.val();
        page = 0;
        render();
      });
      search.on('input', refresh);
      save.on('click', () => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(
          new Blob(['\uFEFF', TableKit.tsv([header, ...matched])], {
            type: 'text/tab-separated-values;charset=utf-8',
          }),
        );
        a.download = 'filtered.tsv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      });
      refresh();
    });
  };
})(jQuery);
