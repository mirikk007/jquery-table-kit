# Table Kit · Таблица с быстрым поиском

A reusable jQuery table plugin for TSV data with natural sorting, pagination and filtered export.

![Таблица с быстрым поиском](preview.png)

## Run offline

[Download ZIP](https://github.com/mirikk007/jquery-table-kit/archive/refs/heads/main.zip), extract all files and open **index.html** in a modern browser. The interface is in Russian and the included example is synthetic. No installation or API key is required.

## Как использовать

Скопируйте таблицу с заголовками или откройте TSV. Нажмите на заголовок для сортировки. Все слова запроса должны встретиться в строке.

Простой TSV без многострочных ячеек и экранирования табуляций. До 10 000 строк, 60 столбцов и 2 МБ при загрузке. При выгрузке потенциальные формулы получают префикс-апостроф.

## Developer notes

~~~js
jQuery('#results').tableKit('Name\tScore\nAda\t10', {size:10})
~~~

The reusable API is **`jQuery.fn.tableKit(text, options)`** in [extension.js](extension.js). Load the [vendor files](vendor/SOURCE.md) in the same order as [index.html](index.html), then load the extension. [app.js](app.js) contains a working example.

Open **index.html?test** to run [the checks](tests.js) in your browser. The page shows PASS and the assertion count or FAIL and the first mismatch.

## Attribution

Independent extension built on [jquery/jquery](https://github.com/jquery/jquery) 4.1.0. The first commit includes a local browser distribution with [provenance](vendor/SOURCE.md) and its [original license](vendor/LICENSE). The original additions are [MIT licensed](LICENSE).
