import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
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
import { useDebounce } from '../hooks/useDebounce';
import Card from '../components/Card';

export default function ItemsList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();

  const q = searchParams.get('q') || '';
  const category = searchParams.get('category') || '';
  const status = searchParams.get('status') || '';
  const sort = searchParams.get('sort') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [searchInput, setSearchInput] = useState(q);
  const debouncedSearch = useDebounce(searchInput, 350);

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    category: 'electronics',
    price: '',
    stock: '5',
    description: '',
  });

  const items = useSelector(selectItems);
  const listStatus = useSelector(selectItemsStatus);
  const listError = useSelector(selectItemsError);
  const pagination = useSelector((state) => selectItemsPagination(state, page));
  const mutationStatus = useSelector(selectMutationStatus);
  const mutationError = useSelector(selectMutationError);

  const hasActiveFilters = Boolean(q || category || status || sort);

  useEffect(() => {
    setSearchInput(q);
  }, [q]);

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

  useEffect(() => {
    const promise = dispatch(fetchItems({ search: q, category, status, sort, page }));
    return () => {
      promise.abort();
    };
  }, [dispatch, q, category, status, sort, page]);

  const updateParam = (key, value) => {
    const params = new URLSearchParams(searchParams);
    value ? params.set(key, String(value)) : params.delete(key);
    if (key !== 'page') params.set('page', '1');
    setSearchParams(params);
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const handleRetry = () => {
    dispatch(fetchItems({ search: q, category, status, sort, page }));
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    try {
      await dispatch(createItem(formData)).unwrap();
      setFormData({
        name: '',
        brand: '',
        category: 'electronics',
        price: '',
        stock: '5',
        description: '',
      });
      setShowCreateForm(false);
      dispatch(fetchItems({ search: q, category, status, sort, page: 1 }));
      dispatch(fetchDashboardStats({ force: true }));
    } catch {
      // ошибка отобразится из mutationError
    }
  };

  return (
    <div className="catalog-page">
      {/* Шапка каталога */}
      <header className="catalog-header">
        <div>
          <div className="catalog-title-row">
            <h1>Каталог оборудования</h1>
            <span className="tag-pill">
              {listStatus === 'loading' ? '...' : `${pagination.total} позиций`}
            </span>
          </div>
          <p className="section-sub">
            Техника и эргономичная мебель для рабочего пространства. Фильтры сохраняются в URL.
          </p>
        </div>

        <button type="button" onClick={() => setShowCreateForm((v) => !v)}>
          {showCreateForm ? 'Закрыть форму' : '+ Добавить товар'}
        </button>
      </header>

      {/* Панель добавления товара */}
      {showCreateForm && (
        <form onSubmit={handleCreateSubmit} className="create-panel">
          <div className="create-panel-head">
            <div>
              <h3>Новый товар</h3>
              <p className="section-sub">Позиция сразу появится в каталоге и обновит аналитику</p>
            </div>
            <button
              type="button"
              className="btn-ghost btn-sm"
              onClick={() => setShowCreateForm(false)}
            >
              Отмена
            </button>
          </div>

          {mutationError && <p className="form-error">{mutationError}</p>}

          <div className="create-grid">
            <label className="field">
              <span>Название *</span>
              <input
                placeholder="Например, Монитор Studio Display"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </label>

            <label className="field">
              <span>Бренд</span>
              <input
                placeholder="Apple, Sony, IKEA..."
                value={formData.brand}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              />
            </label>

            <label className="field">
              <span>Категория</span>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              >
                <option value="electronics">Электроника</option>
                <option value="furniture">Мебель</option>
              </select>
            </label>

            <label className="field">
              <span>Цена ($) *</span>
              <input
                type="number"
                min="0"
                placeholder="499"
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
              <span>Описание</span>
              <input
                placeholder="Короткое описание характеристик и назначения"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </label>
          </div>

          <div className="create-actions">
            <button type="submit" disabled={mutationStatus === 'loading'}>
              {mutationStatus === 'loading' ? 'Сохранение...' : 'Создать товар'}
            </button>
          </div>
        </form>
      )}

      {/* Панель фильтров и быстрые табы */}
      <section className="catalog-toolbar">
        <div className="category-tabs" role="tablist">
          <button
            type="button"
            className={`cat-tab ${category === '' ? 'active' : ''}`}
            onClick={() => updateParam('category', '')}
          >
            Все товары
          </button>
          <button
            type="button"
            className={`cat-tab ${category === 'electronics' ? 'active' : ''}`}
            onClick={() => updateParam('category', 'electronics')}
          >
            Электроника
          </button>
          <button
            type="button"
            className={`cat-tab ${category === 'furniture' ? 'active' : ''}`}
            onClick={() => updateParam('category', 'furniture')}
          >
            Мебель
          </button>
        </div>

        <div className="toolbar-controls">
          <div className="search-field">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
            </svg>
            <input
              placeholder="Поиск по названию, бренду или описанию..."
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

          <select value={status} onChange={(e) => updateParam('status', e.target.value)}>
            <option value="">Любое наличие</option>
            <option value="available">В наличии</option>
            <option value="out_of_stock">Нет в наличии</option>
          </select>

          <select value={sort} onChange={(e) => updateParam('sort', e.target.value)}>
            <option value="">По умолчанию</option>
            <option value="asc">Сначала дешевле</option>
            <option value="desc">Сначала дороже</option>
          </select>

          {hasActiveFilters && (
            <button type="button" className="btn-ghost btn-sm" onClick={resetFilters}>
              Сбросить
            </button>
          )}
        </div>
      </section>

      {/* Скелетоны при загрузке */}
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
              <div className="empty-icon">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                </svg>
              </div>
              <h3>Ничего не найдено</h3>
              <p>Попробуйте изменить поисковый запрос или сбросить активные фильтры.</p>
              {hasActiveFilters && (
                <button type="button" className="btn-ghost" onClick={resetFilters}>
                  Сбросить фильтры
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

          {/* Пагинация */}
          {pagination.total > 0 && (
            <nav className="pagination-bar" aria-label="Пагинация">
              <button
                type="button"
                className="btn-ghost btn-sm"
                disabled={!pagination.hasPrev}
                onClick={() => updateParam('page', page - 1)}
              >
                ← Назад
              </button>

              <span className="pagination-info">
                Страница <strong>{page}</strong> из <strong>{pagination.totalPages}</strong>
              </span>

              <button
                type="button"
                className="btn-ghost btn-sm"
                disabled={!pagination.hasNext}
                onClick={() => updateParam('page', page + 1)}
              >
                Вперед →
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}