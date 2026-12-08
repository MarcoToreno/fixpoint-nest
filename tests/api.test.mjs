import assert from 'node:assert/strict';
import { test } from 'node:test';

const base = process.env.FIXPOINT_TEST_URL ?? 'http://127.0.0.1:3010';

async function json(path, expected = 200) {
  const response = await fetch(base + path, { signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, expected, path);
  assert.match(response.headers.get('content-type'), /application\/json/);
  return response.json();
}

test('категорії та послуги повертаються з SQLite', async () => {
  const categories = (await json('/api/categories')).data;
  assert.equal(categories.length, 3);
  const services = await json('/api/services');
  assert.equal(services.count, 8);
  assert.equal(services.data.length, services.count);
  const battery = (await json('/api/services/4')).data;
  assert.equal(battery.title, 'Заміна акумулятора');
  assert.equal(battery.priceUah, 750);
  assert.equal(battery.category.slug, 'phones');
});

test('фільтри працюють разом і пошук враховує український регістр', async () => {
  const query = new URLSearchParams({ category: 'phones', maxPrice: '800', available: 'true', q: 'АКУМУЛЯТОРА' });
  const response = await json('/api/services?' + query);
  assert.equal(response.count, 1);
  assert.equal(response.data[0].id, 4);
  const affordable = await json('/api/services?category=phones&maxPrice=600');
  assert.deepEqual(affordable.data.map((service) => service.priceUah), [300, 500]);
  const unavailable = await json('/api/services?available=false');
  assert.deepEqual(unavailable.data.map((service) => service.id), [3]);
});

test('API відрізняє порожній результат, неправильний запит і відсутній запис', async () => {
  assert.deepEqual(await json('/api/services?maxPrice=0'), { data: [], count: 0 });
  assert.deepEqual(await json('/api/services?q=%25'), { data: [], count: 0 });
  await json('/api/services?maxPrice=-1', 400);
  await json('/api/services?available=yes', 400);
  await json('/api/services?category=phones&category=laptops', 400);
  await json('/api/services/9999', 404);
});
