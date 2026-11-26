import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDashboardStats,
  setDashboardCategory,
  selectAllDashboardItems,
  selectFilteredDashboardItems,
  selectDashboardCategory,
  selectDashboardStatus,
  selectDashboardError,
  selectDashboardMetrics,
} from '../store/dashboardSlice';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function Dashboard() {
  const dispatch = useDispatch();
  const isOnline = useOnlineStatus();

  const allItems = useSelector(selectAllDashboardItems);
  const filteredItems = useSelector(selectFilteredDashboardItems);
  const filterCat = useSelector(selectDashboardCategory);
  const status = useSelector(selectDashboardStatus);
  const error = useSelector(selectDashboardError);
  const metrics = useSelector(selectDashboardMetrics);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const insights = useMemo(() => {
    const total = filteredItems.length;
    const inStockCount = total - metrics.outOfStock;
    const availabilityPct = total ? Math.round((inStockCount / total) * 100) : 0;

    const totalStockUnits = filteredItems.reduce((sum, i) => sum + (Number(i.stock) || 0), 0);
    const inventoryValue = filteredItems.reduce(
      (sum, i) => sum + (Number(i.price) || 0) * (Number(i.stock) || 0),
      0
    );

    const prices = filteredItems.map((i) => Number(i.price) || 0);
    const minPrice = prices.length ? Math.min(...prices) : 0;
    const maxPrice = prices.length ? Math.max(...prices) : 0;

    // Ценовые сегменты
    const tiers = [
      {
        label: 'Базовый (< $200)',
        count: filteredItems.filter((i) => i.price < 200).length,
        color: '#0ea5e9',
      },
      {
        label: 'Средний ($200 – $600)',
        count: filteredItems.filter((i) => i.price >= 200 && i.price <= 600).length,
        color: '#4f46e5',
      },
      {
        label: 'Премиум (> $600)',
        count: filteredItems.filter((i) => i.price > 600).length,
        color: '#0f172a',
      },
    ];
    const maxTierCount = Math.max(1, ...tiers.map((t) => t.count));

    // Доля категорий (общая)
    const totalAll = Math.max(1, allItems.length);
    const electronicsPct = Math.round((metrics.electronicsCount / totalAll) * 100);
    const furniturePct = 100 - electronicsPct;

    const avgByCategory = (cat) => {
      const list = allItems.filter((i) => i.category === cat);
      if (!list.length) return 0;
      return Math.round(list.reduce((s, i) => s + i.price, 0) / list.length);
    };

    // Позиции с нулевым или критически низким остатком
    const restockAlerts = [...filteredItems]
      .filter((i) => i.status === 'out_of_stock' || i.stock <= 4)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, 5);

    // Топ-5 самых дорогих позиций
    const topItems = [...filteredItems]
      .sort((a, b) => b.price - a.price)
      .slice(0, 5);

    return {
      inStockCount,
      availabilityPct,
      totalStockUnits,
      inventoryValue,
      minPrice,
      maxPrice,
      tiers,
      maxTierCount,
      electronicsPct,
      furniturePct,
      avgElectronics: avgByCategory('electronics'),
      avgFurniture: avgByCategory('furniture'),
      restockAlerts,
      topItems,
    };
  }, [allItems, filteredItems, metrics]);

  const isInitialLoading = status === 'loading' && allItems.length === 0;
  const isFetching = status === 'loading';

  // Параметры SVG-кольца доступности
  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - insights.availabilityPct / 100);

  if (isInitialLoading) {
    return (
      <div className="dash-page">
        <div className="dash-kpi-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton-card" style={{ padding: '1.4rem' }}>
              <div className="skeleton-line short" style={{ marginBottom: '0.8rem' }} />
              <div className="skeleton-line title" style={{ marginBottom: '0.6rem' }} />
              <div className="skeleton-line medium" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (status === 'failed') {
    return (
      <div className="catalog-empty">
        <h3>Ошибка загрузки аналитики</h3>
        <p>{error || 'Не удалось получить статистику.'}</p>
        <button type="button" onClick={() => dispatch(fetchDashboardStats({ force: true }))}>
          Повторить запрос
        </button>
      </div>
    );
  }

  return (
    <div className="dash-page">
      {/* Шапка */}
      <header className="dash-header">
        <div>
          <div className="catalog-title-row">
            <h1>Дашборд аналитики</h1>
            <span className="tag-pill">Live Redux</span>
          </div>
          <p className="section-sub">
            Сводка по каталогу, стоимости склада и критическим остаткам в реальном времени
          </p>
        </div>

        <div className="dash-header-actions">
          <div className="category-tabs" role="tablist">
            <button
              type="button"
              className={`cat-tab ${filterCat === '' ? 'active' : ''}`}
              onClick={() => dispatch(setDashboardCategory(''))}
            >
              Все
            </button>
            <button
              type="button"
              className={`cat-tab ${filterCat === 'electronics' ? 'active' : ''}`}
              onClick={() => dispatch(setDashboardCategory('electronics'))}
            >
              Электроника
            </button>
            <button
              type="button"
              className={`cat-tab ${filterCat === 'furniture' ? 'active' : ''}`}
              onClick={() => dispatch(setDashboardCategory('furniture'))}
            >
              Мебель
            </button>
          </div>

          <button
            type="button"
            className="btn-ghost"
            onClick={() => dispatch(fetchDashboardStats({ force: true }))}
            disabled={isFetching}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className={isFetching ? 'spin' : ''}
            >
              <path d="M21 12a9 9 0 1 1-2.64-6.36" />
              <path d="M21 3v6h-6" />
            </svg>
            {isFetching ? 'Обновление...' : 'Обновить'}
          </button>
        </div>
      </header>

      {!isOnline && (
        <div className="cache-badge" style={{ marginBottom: 0 }}>
          Вы просматриваете кэшированные данные (нет подключения к сети)
        </div>
      )}

      {/* Главная KPI-сетка */}
      <section className="dash-kpi-grid">
        <div className="kpi-card kpi-card-dark">
          <div className="kpi-head">
            <span>Стоимость склада</span>
            <span className="kpi-badge-dark">{insights.totalStockUnits} шт.</span>
          </div>
          <strong className="kpi-value">
            ${insights.inventoryValue.toLocaleString()}
          </strong>
          <span className="kpi-foot">
            Всего позиций в выборке: <strong>{metrics.totalItems}</strong>
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-head">
            <span>Средняя цена</span>
            <span className="kpi-icon-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </span>
          </div>
          <strong className="kpi-value">${metrics.avgPrice}</strong>
          <span className="kpi-foot">
            Диапазон: ${insights.minPrice} —${insights.maxPrice.toLocaleString()}
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-head">
            <span>Высокий рейтинг (&gt; 4.0)</span>
            <span className="kpi-icon-box is-amber">★</span>
          </div>
          <strong className="kpi-value">{metrics.topRated}</strong>
          <span className="kpi-foot">
            {metrics.totalItems
              ? `${Math.round((metrics.topRated / metrics.totalItems) * 100)}% от выбранных позиций`
              : 'Нет данных'}
          </span>
        </div>

        <div className="kpi-card">
          <div className="kpi-head">
            <span>Нет в наличии</span>
            <span className={`kpi-icon-box ${metrics.outOfStock > 0 ? 'is-danger' : 'is-success'}`}>
              {metrics.outOfStock > 0 ? '!' : '✓'}
            </span>
          </div>
          <strong className="kpi-value">{metrics.outOfStock}</strong>
          <span className="kpi-foot">
            Доступно к заказу: {insights.inStockCount} из {metrics.totalItems}
          </span>
        </div>
      </section>

      {/* Средняя аналитическая сетка */}
      <section className="dash-main-grid">
        {/* Левая колонка: Категории + Ценовые сегменты */}
        <div className="dash-col">
          <div className="card">
            <div className="profile-card-head">
              <div>
                <h3>Баланс категорий (общий)</h3>
                <p className="section-sub">Соотношение всех {allItems.length} позиций в базе</p>
              </div>
              <Link to="/items" className="section-link">В каталог →</Link>
            </div>

            <div className="split-bar" aria-label="Разбивка по категориям">
              <div
                className="split-bar-seg seg-electronics"
                style={{ width: `${insights.electronicsPct}%` }}
              />
              <div
                className="split-bar-seg seg-furniture"
                style={{ width: `${insights.furniturePct}%` }}
              />
            </div>

            <div className="split-legend">
              <div className="legend-box">
                <div className="legend-title">
                  <span className="legend-dot seg-electronics" />
                  <span>Электроника</span>
                </div>
                <strong>{metrics.electronicsCount} шт. ({insights.electronicsPct}%)</strong>
                <span className="legend-sub">Средний чек: ${insights.avgElectronics}</span>
              </div>

              <div className="legend-box">
                <div className="legend-title">
                  <span className="legend-dot seg-furniture" />
                  <span>Мебель</span>
                </div>
                <strong>{metrics.furnitureCount} шт. ({insights.furniturePct}%)</strong>
                <span className="legend-sub">Средний чек: ${insights.avgFurniture}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="profile-card-head">
              <div>
                <h3>Ценовые сегменты</h3>
                <p className="section-sub">Распределение позиций по бюджету</p>
              </div>
            </div>

            <div className="bar-chart">
              {insights.tiers.map((tier) => {
                const widthPct = Math.round((tier.count / insights.maxTierCount) * 100);
                return (
                  <div key={tier.label} className="bar-row">
                    <div className="bar-row-head">
                      <span>{tier.label}</span>
                      <strong>{tier.count} поз.</strong>
                    </div>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{ width: `${widthPct}%`, background: tier.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Правая колонка: Доступность (SVG-кольцо) + Критические остатки */}
        <div className="dash-col">
          <div className="card">
            <div className="profile-card-head">
              <div>
                <h3>Здоровье склада</h3>
                <p className="section-sub">Доля доступного оборудования</p>
              </div>
            </div>

            <div className="ring-block">
              <div className="ring-wrap">
                <svg viewBox="0 0 100 100" className="ring-svg">
                  <circle cx="50" cy="50" r={ringRadius} className="ring-bg" />
                  <circle
                    cx="50"
                    cy="50"
                    r={ringRadius}
                    className="ring-progress"
                    strokeDasharray={ringCircumference}
                    strokeDashoffset={ringOffset}
                  />
                </svg>
                <div className="ring-center">
                  <strong>{insights.availabilityPct}%</strong>
                  <span>в наличии</span>
                </div>
              </div>

              <div className="ring-stats">
                <div className="ring-stat-row">
                  <span>В наличии</span>
                  <strong>{insights.inStockCount} поз.</strong>
                </div>
                <div className="ring-stat-row">
                  <span>Нет в наличии</span>
                  <strong style={{ color: metrics.outOfStock > 0 ? 'var(--danger)' : 'inherit' }}>
                    {metrics.outOfStock} поз.
                  </strong>
                </div>
                <div className="ring-stat-row">
                  <span>Суммарный остаток</span>
                  <strong>{insights.totalStockUnits} шт.</strong>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="profile-card-head">
              <div>
                <h3>Требуют пополнения</h3>
                <p className="section-sub">Нет на складе или осталось ≤ 4 шт.</p>
              </div>
            </div>

            {insights.restockAlerts.length === 0 ? (
              <div className="fav-empty" style={{ padding: '1.5rem 1rem' }}>
                <p style={{ margin: 0 }}>Все позиции в достаточном количестве.</p>
              </div>
            ) : (
              <div className="alert-list">
                {insights.restockAlerts.map((item) => (
                  <Link to={`/items/${item.id}`} key={item.id} className="alert-row">
                    <div className="alert-row-info">
                      <span className="alert-name">{item.name}</span>
                      <span className="alert-brand">{item.brand} • ${item.price}</span>
                    </div>
                    <span className={`alert-pill ${item.stock === 0 ? 'is-zero' : 'is-low'}`}>
                      {item.stock === 0 ? '0 шт.' : `${item.stock} шт.`}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Нижняя таблица: Топ-5 позиций */}
      <section className="card">
        <div className="profile-card-head">
          <div>
            <h3>Топ-5 позиций по стоимости</h3>
            <p className="section-sub">Самые дорогие позиции в текущей выборке</p>
          </div>
          <Link to="/items?sort=desc" className="section-link">Смотреть все →</Link>
        </div>

        <div className="dash-table-wrap">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Товар</th>
                <th>Категория</th>
                <th>Статус</th>
                <th>Рейтинг</th>
                <th style={{ textAlign: 'right' }}>Цена</th>
              </tr>
            </thead>
            <tbody>
              {insights.topItems.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Link to={`/items/${item.id}`} className="dash-table-link">
                      {item.name}
                    </Link>
                    <div className="dash-table-sub">{item.brand}</div>
                  </td>
                  <td>
                    <span className="tag-pill">
                      {item.category === 'electronics' ? 'Электроника' : 'Мебель'}
                    </span>
                  </td>
                  <td>
                    <span className={`dash-status ${item.status === 'available' ? 'in-stock' : 'out-stock'}`}>
                      <span className={`stock-dot ${item.status === 'available' ? 'in-stock' : 'out-stock'}`} />
                      {item.status === 'available' ? `${item.stock} шт.` : 'Нет'}
                    </span>
                  </td>
                  <td>
                    <span className="rating-pill">★ {item.rating}</span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <strong className="dash-price">${item.price.toLocaleString()}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}