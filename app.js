'use strict';
const input = byId('input');
input.value =
  'Товар\tКатегория\tОстаток\tСклад\nБлокнот\tБумага\t24\tКазань\nМаркер\tПисьмо\t7\tМосква\nЛинейка\tЧертёж\t32\tСамара\nТетрадь\tБумага\t80\tМосква\nКарандаш\tПисьмо\t102\tКазань\nАльбом\tБумага\t9\tСамара\nРучка\tПисьмо\t40\tКазань';
function apply() {
  try {
    jQuery('#results').tableKit(input.value);
    warn('');
    byId('results').hidden = false;
  } catch (e) {
    warn(e.message);
    byId('results').hidden = true;
  }
}
byId('apply').onclick = apply;
byId('file').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    input.value = await readText(file, 2e6);
    apply();
  } catch (e) {
    warn(e.message);
  } finally {
    e.target.value = '';
  }
};
apply();

input.oninput = () => {
  byId('results').hidden = true;
  warn('');
};
