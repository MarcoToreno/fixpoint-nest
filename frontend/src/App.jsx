import { useEffect, useState } from 'react';

const emptyFilters = { q: '', category: '', maxPrice: '', available: '' };
const money = new Intl.NumberFormat('uk-UA');

async function fetchData(path, signal) {
  const response = await fetch(path, { signal, headers: { Accept: 'application/json' } });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message || `Помилка API (HTTP ${response.status}).`);
  }
  return response.json();
}

export function App() {
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [form, setForm] = useState(emptyFilters);
  const [applied, setApplied] = useState(emptyFilters);
  const [result, setResult] = useState({ data: [], count: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    fetchData('/api/categories', controller.signal)
      .then(({ data }) => setCategories(data))
      .catch(() => {
        if (!controller.signal.aborted) setCategoryError('Не вдалося завантажити категорії. Онови сторінку, щоб повторити.');
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const query = new URLSearchParams();
    for (const [name, value] of Object.entries(applied)) {
      if (value.trim()) query.set(name, value.trim());
    }
    setLoading(true);
    setError('');
    fetchData(`/api/services?${query}`, controller.signal)
      .then(setResult)
      .catch((requestError) => {
        if (!controller.signal.aborted) setError(requestError.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [applied]);

  function update(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  function apply(event) {
    event.preventDefault();
    setApplied({ ...form });
  }

  function reset() {
    setForm(emptyFilters);
    setApplied({ ...emptyFilters });
  }

  return (
    <>
      <header className="site-header">
        <div className="wrap brand">
          <span className="brand-mark" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>FixPoint</span>
          <span className="brand-caption">Майстерня ремонту техніки</span>
        </div>
      </header>

      <main className="wrap">
        <h1>Каталог послуг</h1>
        <p className="intro">Знайди потрібний ремонт і перевір ціну, тривалість та доступність.</p>

        <form className="filter-panel" onSubmit={apply}>
          <div className="filter-fields">
            <div className="field">
              <label htmlFor="search">Пошук за назвою</label>
              <input id="search" name="q" value={form.q} onChange={update} maxLength={100} placeholder="Наприклад, акумулятор" />
            </div>
            <div className="field">
              <label htmlFor="category">Категорія</label>
              <select id="category" name="category" value={form.category} onChange={update}>
                <option value="">Усі категорії</option>
                {categories.map((category) => <option key={category.id} value={category.slug}>{category.name}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="max-price">Ціна до, грн</label>
              <input id="max-price" name="maxPrice" type="number" inputMode="numeric" min="0" max="100000" step="1" value={form.maxPrice} onChange={update} placeholder="Будь-яка" />
            </div>
            <div className="field">
              <label htmlFor="available">Доступність</label>
              <select id="available" name="available" value={form.available} onChange={update}>
                <option value="">Будь-яка</option>
                <option value="true">Доступні</option>
                <option value="false">Тимчасово недоступні</option>
              </select>
            </div>
          </div>
          {categoryError && <p className="error" role="alert">{categoryError}</p>}
          <div className="filter-actions">
            <button type="submit">Застосувати</button>
            <button type="button" className="secondary" onClick={reset}>Скинути</button>
          </div>
        </form>

        <section aria-label="Результати пошуку" aria-busy={loading}>
          <p className="result-count" role="status">
            {loading ? 'Завантажуємо послуги…' : error ? '' : `Знайдено послуг: ${result.count}`}
          </p>
          {!loading && error && <p className="message error" role="alert">{error} Перевір, чи запущений сервер, і натисни «Застосувати».</p>}
          {!loading && !error && result.count === 0 && <p className="message">За цими фільтрами послуг немає. Зміни умови або скинь фільтри.</p>}
          {!loading && !error && result.count > 0 && (
            <ul className="services">
              {result.data.map((service) => <li className="service" key={service.id}>
                <div>
                  <p className="category">{service.category.name}</p>
                  <h2>{service.title}</h2>
                  <p className="description">{service.description}</p>
                </div>
                <div className="service-meta">
                  <strong>{money.format(service.priceUah)} грн</strong>
                  <span>{service.durationMinutes} хв</span>
                  <span className={service.available ? 'status' : 'status paused'}>
                    {service.available ? 'Доступно' : 'Тимчасово недоступно'}
                  </span>
                </div>
              </li>)}
            </ul>
          )}
        </section>
      </main>
    </>
  );
}
