import { useSearchParams } from 'react-router-dom';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchItems,
  createItem,
  selectItems,
  selectItemsStatus,
  selectItemsError,
  selectItemsPagination,
  selectMutationStatus,
  selectMutationError,
} from '../store/itemsSlice';
import { fetchDashboardStats } from '../store/dashboardSlice';
import { getCatalogFiltersMeta } from '../services/partsService';
import { useDebounce } from '../hooks/useDebounce';
import Card from '../components/Card';

export default function ItemsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();

  const meta = useMemo(() => getCatalogFiltersMeta(), []);

  // Все параметры из URL
  const q = searchParams.get('q') || '';
  const fitmentType = searchParams.get('fitmentType') || '';
  const category = searchParams.get('category') || '';
  const carMake = searchParams.get('carMake') || '';
  const carModel = searchParams.get('carModel') || '';
  const brand = searchParams.get('brand') || '';
  const partType = searchParams.get('partType') || '';
  const status = searchParams.get('status') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const minRating = searchParams.get('minRating') || '';
  const sort = searchParams.get('sort') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const pageSize = parseInt(searchParams.get('pageSize') || '12', 10);

  const [searchInput, setSearchInput] = useState(q);
  const debouncedSearch = useDebounce(searchInput, 350);
  const [showAdvanced, setShowAdvanced] = useState(
      Boolean(brand || partType || minPrice || maxPrice || minRating)
  );
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createSuccess, setCreateSuccess] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    category: 'fluids',
    fitmentType: 'universal',
    carMake: 'Toyota',
    carModel: 'Camry XV70',
    brand: '',
    partType: 'aftermarket',
    price: '',
    stock: '10',
    warrantyMonths: '12',
    specs: '',
    description: '',
  });

  const items = useSelector(selectItems);
  const listStatus = useSelector(selectItemsStatus);
  const listError = useSelector(selectItemsError);
  const pagination = useSelector((state) => selectItemsPagination(state, page, pageSize));
  const mutationStatus = useSelector(selectMutationStatus);
  const mutationError = useSelector(selectMutationError);

  const availableModels = useMemo(() => {
    if (carMake && meta.modelsByMake[carMake]) {
      return meta.modelsByMake[carMake];
    }
    return meta.carModels.map((c) => c.model);
  }, [carMake, meta]);

  const formModels = useMemo(() => {
    return meta.modelsByMake[formData.carMake] || [];
  }, [formData.carMake, meta]);

  const activeFilterCount = [
    q,
    fitmentType,
    category,
    carMake,
    carModel,
    brand,
    partType,
    status,
    minPrice,
    maxPrice,
    minRating,
    sort,
  ].filter(Boolean).length;

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

  // Debounce -> URL (без дублирования при неизменном значении)
  useEffect(() => {
    setSearchParams(
        (prev) => {
          const currentQ = prev.get('q') || '';
          if (debouncedSearch === currentQ) return prev;
          const params = new URLSearchParams(prev);
          if (debouncedSearch) {
            params.set('q', debouncedSearch);
          } else {
            params.delete('q');
          }
          params.set('page', '1');
          return params;
        },
        { replace: true }
    );
  }, [debouncedSearch, setSearchParams]);

  // Запрос к API при изменении URL-параметров с отменой устаревших запросов
  useEffect(() => {
    const promise = dispatch(
        fetchItems({
          search: q,
          fitmentType,
          category,
          carMake,
          carModel,
          brand,
          partType,
          status,
          minPrice,
          maxPrice,
          minRating,
          sort,
          page,
          pageSize,
        })
    );
    return () => {
      promise.abort();
    };
  }, [
    dispatch,
    q,
    fitmentType,
    category,
    carMake,
    carModel,
    brand,
    partType,
    status,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page,
    pageSize,
  ]);

  const updateParam = useCallback(
      (key, value) => {
        const params = new URLSearchParams(searchParams);
        if (value) {
          params.set(key, String(value));
        } else {
          params.delete(key);
        }
        if (key === 'carMake') {
          params.delete('carModel');
        }
        if (key !== 'page') {
          params.set('page', '1');
        }
        setSearchParams(params);
      },
      [searchParams, setSearchParams]
  );

  const resetFilters = useCallback(() => {
    setSearchInput('');
    setSearchParams({});
  }, [setSearchParams]);

  const handleRetry = useCallback(() => {
    dispatch(
        fetchItems({
          search: q,
          fitmentType,
          category,
          carMake,
          carModel,
          brand,
          partType,
          status,
          minPrice,
          maxPrice,
          minRating,
          sort,
          page,
          pageSize,
        })
    );
  }, [
    dispatch,
    q,
    fitmentType,
    category,
    carMake,
    carModel,
    brand,
    partType,
    status,
    minPrice,
    maxPrice,
    minRating,
    sort,
    page,
    pageSize,
  ]);

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      const created = await dispatch(createItem(formData)).unwrap();
      setFormData({
        name: '',
        sku: '',
        category: 'fluids',
        fitmentType: 'universal',
        carMake: 'Toyota',
        carModel: 'Camry XV70',
        brand: '',
        partType: 'aftermarket',
        price: '',
        stock: '10',
        warrantyMonths: '12',
        specs: '',
        description: '',
      });
      setShowCreateForm(false);
      setCreateSuccess(`Запчасть «${created.name}» (${created.sku}) добавлена в каталог.`);
      setTimeout(() => setCreateSuccess(''), 3500);
      dispatch(
          fetchItems({
            search: q,
            fitmentType,
            category,
            carMake,
            carModel,
            brand,
            partType,
            status,
            minPrice,
            maxPrice,
            minRating,
            sort,
            page: 1,
            pageSize,
          })
      );
      dispatch(fetchDashboardStats({ force: true }));
    } catch {
      // ошибка в mutationError
    }
  };

  return (
      <div className="catalog-page">
        <header className="catalog-header">
          <div>
            <div className="catalog-title-row">
              <h1>Каталог автозапчастей</h1>
              <span className="tag-pill">
              {listStatus === 'loading' ? '...' : `${pagination.total} позиций`}
            </span>
            </div>
            <p className="section-sub">
              250+ деталей для 18 моделей авто, масла, антифризы и расходники. Выберите марку — покажем совместимое и универсальное.
            </p>
          </div>

          <button type="button" onClick={() => setShowCreateForm((v) => !v)}>
            {showCreateForm ? 'Закрыть форму' : '+ Добавить запчасть'}
          </button>
        </header>

        {createSuccess && <div className="toast-banner is-success">{createSuccess}</div>}

        {/* Форма добавления позиции */}
        {showCreateForm && (
            <form onSubmit={handleCreateSubmit} className="create-panel">
              <div className="create-panel-head">
                <div>
                  <h3>Новая позиция на склад</h3>
                  <p className="section-sub">Сохраняется в локальной базе и сразу доступна в гараже и дашборде</p>
                </div>
                <button type="button" className="btn-ghost btn-sm" onClick={() => setShowCreateForm(false)}>
                  Отмена
                </button>
              </div>

              {mutationError && <p className="form-error">{mutationError}</p>}

              <div className="create-grid">
                <label className="field">
                  <span>Название *</span>
                  <input
                      placeholder="Например, Масло 5W-30 Synth 4л"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                  />
                </label>

                <label className="field">
                  <span>Бренд *</span>
                  <input
                      placeholder="Bosch, Brembo, Liqui Moly..."
                      value={formData.brand}
                      onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      required
                  />
                </label>

                <label className="field">
                  <span>Артикул (SKU)</span>
                  <input
                      placeholder="Автогенерация если пусто"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  />
                </label>

                <label className="field">
                  <span>Категория</span>
                  <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {meta.categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                </label>

                <label className="field">
                  <span>Применимость</span>
                  <select
                      value={formData.fitmentType}
                      onChange={(e) => setFormData({ ...formData, fitmentType: e.target.value })}
                  >
                    <option value="universal">Универсальная (для всех авто)</option>
                    <option value="specific">Под конкретную модель</option>
                  </select>
                </label>

                <label className="field">
                  <span>Тип детали</span>
                  <select
                      value={formData.partType}
                      onChange={(e) => setFormData({ ...formData, partType: e.target.value })}
                  >
                    <option value="aftermarket">Аналог (Aftermarket)</option>
                    <option value="oem">Оригинал (OEM)</option>
                  </select>
                </label>

                {formData.fitmentType === 'specific' && (
                    <>
                      <label className="field">
                        <span>Марка авто</span>
                        <select
                            value={formData.carMake}
                            onChange={(e) => {
                              const nextMake = e.target.value;
                              const firstModel = meta.modelsByMake[nextMake]?.[0] || '';
                              setFormData({ ...formData, carMake: nextMake, carModel: firstModel });
                            }}
                        >
                          {meta.makes.map((m) => (
                              <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </label>

                      <label className="field">
                        <span>Модель авто</span>
                        <select
                            value={formData.carModel}
                            onChange={(e) => setFormData({ ...formData, carModel: e.target.value })}
                        >
                          {formModels.map((m) => (
                              <option key={m} value={m}>{m}</option>
                          ))}
                        </select>
                      </label>
                    </>
                )}

                <label className="field">
                  <span>Цена ($) *</span>
                  <input
                      type="number"
                      min="1"
                      placeholder="65"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                  />
                </label>

                <label className="field">
                  <span>Остаток (шт.)</span>
                  <input
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  />
                </label>

                <label className="field field-full">
                  <span>Спецификация / описание</span>
                  <input
                      placeholder="Например: API SP / ILSAC GF-6A • 4л"
                      value={formData.specs}
                      onChange={(e) => setFormData({ ...formData, specs: e.target.value })}
                  />
                </label>
              </div>

              <div className="create-actions">
                <button type="submit" disabled={mutationStatus === 'loading'}>
                  {mutationStatus === 'loading' ? 'Сохранение...' : 'Добавить на склад'}
                </button>
              </div>
            </form>
        )}

        {/* Панель фильтров */}
        <section className="catalog-toolbar">
          <div className="toolbar-top-row">
            <div className="category-tabs" role="tablist">
              <button
                  type="button"
                  className={`cat-tab ${fitmentType === '' ? 'active' : ''}`}
                  onClick={() => updateParam('fitmentType', '')}
              >
                Все детали
              </button>
              <button
                  type="button"
                  className={`cat-tab ${fitmentType === 'universal' ? 'active' : ''}`}
                  onClick={() => updateParam('fitmentType', 'universal')}
              >
                Универсальные (масла, АКБ, химия)
              </button>
              <button
                  type="button"
                  className={`cat-tab ${fitmentType === 'specific' ? 'active' : ''}`}
                  onClick={() => updateParam('fitmentType', 'specific')}
              >
                Под модель авто
              </button>
            </div>

            <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => setShowAdvanced((v) => !v)}
            >
              {showAdvanced ? 'Скрыть доп. фильтры' : 'Ещё фильтры (цена, бренд, OEM)'}
            </button>
          </div>

          {/* Основной ряд: поиск + авто + категория + сортировка */}
          <div className="toolbar-controls">
            <div className="search-field">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
              </svg>
              <input
                  placeholder="Поиск по названию, артикулу (SKU), бренду или авто..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
              />
              {searchInput && (
                  <button
                      type="button"
                      className="search-clear"
                      onClick={() => setSearchInput('')}
                      aria-label="Очистить поиск"
                  >
                    ×
                  </button>
              )}
            </div>

            <select value={category} onChange={(e) => updateParam('category', e.target.value)}>
              <option value="">Все категории</option>
              {meta.categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>

            <select value={carMake} onChange={(e) => updateParam('carMake', e.target.value)}>
              <option value="">Любая марка</option>
              {meta.makes.map((m) => (
                  <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <select value={carModel} onChange={(e) => updateParam('carModel', e.target.value)}>
              <option value="">Любая модель</option>
              {availableModels.map((m) => (
                  <option key={m} value={m}>{m}</option>
              ))}
            </select>

            <select value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
              <option value="">Сортировка: по умолчанию</option>
              <option value="price_asc">Цена: сначала дешевле</option>
              <option value="price_desc">Цена: сначала дороже</option>
              <option value="rating_desc">Рейтинг: сначала высокий</option>
              <option value="name_asc">Название: А → Я</option>
              <option value="stock_desc">Остаток: больше на складе</option>
            </select>
          </div>

          {/* Расширенный ряд: бренд, OEM, наличие, цена от/до, рейтинг */}
          {showAdvanced && (
              <div className="toolbar-advanced">
                <select value={brand} onChange={(e) => updateParam('brand', e.target.value)}>
                  <option value="">Любой бренд</option>
                  {meta.brands.map((b) => (
                      <option key={b} value={b}>{b}</option>
                  ))}
                </select>

                <select value={partType} onChange={(e) => updateParam('partType', e.target.value)}>
                  <option value="">OEM и Аналоги</option>
                  <option value="oem">Только OEM (оригинал)</option>
                  <option value="aftermarket">Только Аналоги</option>
                </select>

                <select value={status} onChange={(e) => updateParam('status', e.target.value)}>
                  <option value="">Любое наличие</option>
                  <option value="available">В наличии</option>
                  <option value="out_of_stock">Нет в наличии</option>
                </select>

                <select value={minRating} onChange={(e) => updateParam('minRating', e.target.value)}>
                  <option value="">Любой рейтинг</option>
                  <option value="4.5">Рейтинг 4.5+</option>
                  <option value="4.8">Рейтинг 4.8+</option>
                </select>

                <div className="price-range-pair">
                  <input
                      type="number"
                      min="0"
                      placeholder="Цена от $"
                      value={minPrice}
                      onChange={(e) => updateParam('minPrice', e.target.value)}
                  />
                  <input
                      type="number"
                      min="0"
                      placeholder="до $"
                      value={maxPrice}
                      onChange={(e) => updateParam('maxPrice', e.target.value)}
                  />
                </div>

                {activeFilterCount > 0 && (
                    <button type="button" className="btn-ghost btn-sm" onClick={resetFilters}>
                      Сбросить ({activeFilterCount})
                    </button>
                )}
              </div>
          )}
        </section>

        {/* Скелетон загрузки */}
        {listStatus === 'loading' && (
            <div className="catalog-grid">
              {Array.from({ length: 6 }).map((_, idx) => (
                  <div key={idx} className="skeleton-card">
                    <div className="skeleton-visual" />
                    <div className="skeleton-body">
                      <div className="skeleton-line short" />
                      <div className="skeleton-line title" />
                      <div className="skeleton-line" />
                      <div className="skeleton-line medium" />
                    </div>
                  </div>
              ))}
            </div>
        )}

        {/* Ошибка */}
        {listStatus === 'failed' && (
            <div className="catalog-empty">
              <h3>Не удалось загрузить каталог</h3>
              <p>{listError}</p>
              <button type="button" onClick={handleRetry}>Повторить запрос</button>
            </div>
        )}

        {/* Сетка товаров */}
        {listStatus === 'succeeded' && (
            <>
              {items.length === 0 ? (
                  <div className="catalog-empty">
                    <h3>Подходящих запчастей не найдено</h3>
                    <p>Попробуйте смягчить фильтры, убрать ограничение цены или сбросить марку авто.</p>
                    {activeFilterCount > 0 && (
                        <button type="button" className="btn-ghost" onClick={resetFilters}>
                          Сбросить все фильтры
                        </button>
                    )}
                  </div>
              ) : (
                  <div className="catalog-grid">
                    {items.map((item) => (
                        <Card key={item.id} item={item} />
                    ))}
                  </div>
              )}

              {/* Пагинация + выбор pageSize */}
              {pagination.total > 0 && (
                  <nav className="pagination-bar" aria-label="Пагинация">
                    <div className="pagination-group">
                      <button
                          type="button"
                          className="btn-ghost btn-sm"
                          disabled={!pagination.hasPrev}
                          onClick={() => updateParam('page', page - 1)}
                      >
                        ← Назад
                      </button>

                      <span className="pagination-info">
                  Страница <strong>{page}</strong> из <strong>{pagination.totalPages}</strong> (всего {pagination.total})
                </span>

                      <button
                          type="button"
                          className="btn-ghost btn-sm"
                          disabled={!pagination.hasNext}
                          onClick={() => updateParam('page', page + 1)}
                      >
                        Вперед →
                      </button>
                    </div>

                    <label className="pagesize-select">
                      <span>На странице:</span>
                      <select
                          value={pageSize}
                          onChange={(e) => updateParam('pageSize', e.target.value)}
                      >
                        <option value="12">12</option>
                        <option value="24">24</option>
                        <option value="48">48</option>
                      </select>
                    </label>
                  </nav>
              )}
            </>
        )}
      </div>
  );
}