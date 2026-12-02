import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDashboardStats,
  setDashboardCategory,
  setDashboardFitment,
  selectAllDashboardItems,
  selectFilteredDashboardItems,
  selectDashboardCategory,
  selectDashboardFitment,
  selectDashboardStatus,
  selectDashboardError,
  selectDashboardMetrics,
} from '../store/dashboardSlice';
import {
  fetchVehicles,
  fetchOrders,
  selectGarageSummary,
} from '../store/garageSlice';
import { PART_CATEGORIES } from '../services/partsSeed';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

const CAT_LABELS = PART_CATEGORIES.reduce((acc, c) => {
  acc[c.id] = c.label;
  return acc;
}, {});

export default function Dashboard() {
  const dispatch = useDispatch();
  const isOnline = useOnlineStatus();

  const allItems = useSelector(selectAllDashboardItems);
  const filteredItems = useSelector(selectFilteredDashboardItems);
  const filterCat = useSelector(selectDashboardCategory);
  const filterFitment = useSelector(selectDashboardFitment);
  const status = useSelector(selectDashboardStatus);
  const error = useSelector(selectDashboardError);
  const metrics = useSelector(selectDashboardMetrics);
  const garageSummary = useSelector(selectGarageSummary);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    dispatch(fetchVehicles());
    dispatch(fetchOrders());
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

    const tiers = [
      {
        label: 'Расходники (< $50)',
        count: filteredItems.filter((i) => i.price < 50).length,
        color: '#0ea5e9',
      },
      {
        label: 'Средний сегмент ($50 – $150)',
        count: filteredItems.filter((i) => i.price >= 50 && i.price <= 150).length,
        color: '#4f46e5',
      },
      {
        label: 'Крупные узлы (> $150)',
        count: filteredItems.filter((i) => i.price > 150).length,
        color: '#0f172a',
      },
    ];
    const maxTierCount = Math.max(1, ...tiers.map((t) => t.count));

    const totalAll = Math.max(1, allItems.length);
    const universalPct = Math.round((metrics.universalCount / totalAll) * 100);
    const specificPct = 100 - universalPct;
    const oemPct = Math.round((metrics.oemCount / totalAll) * 100);

    const maxCatCount = Math.max(1, ...metrics.categoryBreakdown.map((c) => c.count));

    const restockAlerts = [...filteredItems]
        .filter((i) => i.status === 'out_of_stock' || i.stock <= 3)
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 6);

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
      universalPct,
      specificPct,
      oemPct,
      maxCatCount,
      restockAlerts,
      topItems,
    };
  }, [allItems, filteredItems, metrics]);

  const isInitialLoading = status === 'loading' && allItems.length === 0;
  const isFetching = status === 'loading';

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
        {/* Шапка и интерактивные фильтры */}
        <header className="dash-header">
          <div>
            <div className="catalog-title-row">
              <h1>Аналитика склада и гаража</h1>
              <span className="tag-pill">Live Redux</span>
            </div>
            <p className="section-sub">
              Пересчёт остатков, стоимости склада, категорий и бюджетов ТО в реальном времени
            </p>
          </div>

          <div className="dash-header-actions">
            <div className="category-tabs" role="tablist">
              <button
                  type="button"
                  className={`cat-tab ${filterFitment === '' ? 'active' : ''}`}
                  onClick={() => dispatch(setDashboardFitment(''))}
              >
                Все
              </button>
              <button
                  type="button"
                  className={`cat-tab ${filterFitment === 'universal' ? 'active' : ''}`}
                  onClick={() => dispatch(setDashboardFitment('universal'))}
              >
                Универсальные
              </button>
              <button
                  type="button"
                  className={`cat-tab ${filterFitment === 'specific' ? 'active' : ''}`}
                  onClick={() => dispatch(setDashboardFitment('specific'))}
              >
                Модельные
              </button>
            </div>

            <select
                className="dash-select"
                value={filterCat}
                onChange={(e) => dispatch(setDashboardCategory(e.target.value))}
            >
              <option value="">Все категории</option>
              {PART_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.label}</option>
              ))}
            </select>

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

        {/* 4 главные KPI-метрики */}
        <section className="dash-kpi-grid">
          <div className="kpi-card kpi-card-dark">
            <div className="kpi-head">
              <span>Стоимость склада</span>
              <span className="kpi-badge-dark">{insights.totalStockUnits.toLocaleString()} шт.</span>
            </div>
            <strong className="kpi-value">${insights.inventoryValue.toLocaleString()}</strong>
            <span className="kpi-foot">
            Позиций в выборке: <strong>{metrics.totalItems}</strong>
          </span>
          </div>

          <div className="kpi-card">
            <div className="kpi-head">
              <span>Средняя цена</span>
              <span className="kpi-icon-box">$</span>
            </div>
            <strong className="kpi-value">${metrics.avgPrice}</strong>
            <span className="kpi-foot">
            Диапазон: ${insights.minPrice} —${insights.maxPrice.toLocaleString()}
          </span>
          </div>

          <div className="kpi-card">
            <div className="kpi-head">
              <span>Рейтинг 4.5+</span>
              <span className="kpi-icon-box is-amber">★</span>
            </div>
            <strong className="kpi-value">{metrics.topRated}</strong>
            <span className="kpi-foot">
            {metrics.totalItems
                ? `${Math.round((metrics.topRated / metrics.totalItems) * 100)}% от выборки`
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
            В наличии: {insights.inStockCount} из {metrics.totalItems}
          </span>
          </div>
        </section>

        {/* Средняя аналитическая сетка */}
        <section className="dash-main-grid">
          {/* Левая колонка */}
          <div className="dash-col">
            {/* Срез 1: 6 категорий (кликабельный фильтр) */}
            <div className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Разбивка по 6 категориям</h3>
                  <p className="section-sub">Нажмите на категорию, чтобы отфильтровать дашборд</p>
                </div>
                {filterCat && (
                    <button
                        type="button"
                        className="btn-ghost btn-sm"
                        onClick={() => dispatch(setDashboardCategory(''))}
                    >
                      Сбросить
                    </button>
                )}
              </div>

              <div className="bar-chart">
                {metrics.categoryBreakdown.map((cat) => {
                  const widthPct = Math.round((cat.count / insights.maxCatCount) * 100);
                  const isSelected = filterCat === cat.id;
                  return (
                      <button
                          key={cat.id}
                          type="button"
                          className={`bar-row-btn ${isSelected ? 'is-selected' : ''}`}
                          onClick={() => dispatch(setDashboardCategory(isSelected ? '' : cat.id))}
                      >
                        <div className="bar-row-head">
                          <span>{cat.label}</span>
                          <strong>{cat.count} поз. • ср. ${cat.avgPrice}</strong>
                        </div>
                        <div className="bar-track">
                          <div
                              className="bar-fill"
                              style={{
                                width: `${widthPct}%`,
                                background: isSelected ? '#4f46e5' : '#0f172a',
                              }}
                          />
                        </div>
                      </button>
                  );
                })}
              </div>
            </div>

            {/* Срез 2: Универсальные vs Модельные + OEM */}
            <div className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Структура ассортимента</h3>
                  <p className="section-sub">Соотношение универсальных, модельных и OEM-деталей</p>
                </div>
                <Link to="/items" className="section-link">В каталог →</Link>
              </div>

              <div className="split-bar">
                <div className="split-bar-seg seg-electronics" style={{ width: `${insights.universalPct}%` }} />
                <div className="split-bar-seg seg-furniture" style={{ width: `${insights.specificPct}%` }} />
              </div>

              <div className="split-legend">
                <div className="legend-box">
                  <div className="legend-title">
                    <span className="legend-dot seg-electronics" />
                    <span>Универсальные</span>
                  </div>
                  <strong>{metrics.universalCount} шт. ({insights.universalPct}%)</strong>
                  <span className="legend-sub">Масла, антифризы, АКБ, химия</span>
                </div>

                <div className="legend-box">
                  <div className="legend-title">
                    <span className="legend-dot seg-furniture" />
                    <span>Под модель авто</span>
                  </div>
                  <strong>{metrics.specificCount} шт. ({insights.specificPct}%)</strong>
                  <span className="legend-sub">OEM: {metrics.oemCount} ({insights.oemPct}%) • Аналоги: {metrics.aftermarketCount}</span>
                </div>
              </div>
            </div>

            {/* Срез 3: Ценовые сегменты */}
            <div className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Ценовые сегменты</h3>
                  <p className="section-sub">Распределение текущей выборки по стоимости</p>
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
                          <div className="bar-fill" style={{ width: `${widthPct}%`, background: tier.color }} />
                        </div>
                      </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Правая колонка */}
          <div className="dash-col">
            {/* Здоровье склада */}
            <div className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Доступность склада</h3>
                  <p className="section-sub">Доля позиций, готовых к выдаче в гараж</p>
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
                    <span>Нет на складе</span>
                    <strong style={{ color: metrics.outOfStock > 0 ? 'var(--danger)' : 'inherit' }}>
                      {metrics.outOfStock} поз.
                    </strong>
                  </div>
                  <div className="ring-stat-row">
                    <span>Единиц товара</span>
                    <strong>{insights.totalStockUnits.toLocaleString()} шт.</strong>
                  </div>
                </div>
              </div>
            </div>

            {/* Сводка гаража и заказ-нарядов */}
            <div className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Гараж и заказ-наряды</h3>
                  <p className="section-sub">Связь склада с автопарком</p>
                </div>
                <Link to="/garage" className="section-link">Открыть гараж →</Link>
              </div>

              <div className="api-info-list">
                <div className="api-info-row">
                  <span>Автомобилей в гараже</span>
                  <strong>{garageSummary.totalVehicles}</strong>
                </div>
                <div className="api-info-row">
                  <span>Установлено деталей</span>
                  <strong>{garageSummary.installedOrdersCount}</strong>
                </div>
                <div className="api-info-row">
                  <span>Освоено бюджета ТО</span>
                  <strong>
                    ${garageSummary.totalSpent.toLocaleString()} /${garageSummary.totalBudget.toLocaleString()}
                  </strong>
                </div>
              </div>
            </div>

            {/* Требуют пополнения */}
            <div className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Требуют пополнения</h3>
                  <p className="section-sub">Остаток 0–3 шт. (клик для редактирования)</p>
                </div>
              </div>

              {insights.restockAlerts.length === 0 ? (
                  <div className="fav-empty" style={{ padding: '1.25rem' }}>
                    <p style={{ margin: 0 }}>Критических остатков нет.</p>
                  </div>
              ) : (
                  <div className="alert-list">
                    {insights.restockAlerts.map((item) => (
                        <Link to={`/items/${item.id}`} key={item.id} className="alert-row">
                          <div className="alert-row-info">
                            <span className="alert-name">{item.name}</span>
                            <span className="alert-brand">{item.sku} • {item.brand} • ${item.price}</span>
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

        {/* Топ-5 дорогих позиций */}
        <section className="card">
          <div className="profile-card-head">
            <div>
              <h3>Топ-5 позиций по стоимости</h3>
              <p className="section-sub">Самые дорогие узлы и расходники в текущей выборке</p>
            </div>
            <Link to="/items?sort=price_desc" className="section-link">Весь список →</Link>
          </div>

          <div className="dash-table-wrap">
            <table className="dash-table">
              <thead>
              <tr>
                <th>Запчасть</th>
                <th>Применимость</th>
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
                      <div className="dash-table-sub">{item.sku} • {item.brand}</div>
                    </td>
                    <td>
                    <span className={`fitment-badge ${item.fitmentType === 'universal' ? 'is-uni' : 'is-spec'}`}>
                      {item.fitmentType === 'universal' ? 'Универсальное' : `${item.carMake} ${item.carModel}`}
                    </span>
                    </td>
                    <td>
                      <span className="tag-pill">{CAT_LABELS[item.category] || item.category}</span>
                    </td>
                    <td>
                    <span className="dash-status">
                      <span className={`stock-dot ${item.status === 'available' ? 'in-stock' : 'out-stock'}`} />
                      {item.status === 'available' ? `${item.stock} шт.` : 'Нет'}
                    </span>
                    </td>
                    <td><span className="rating-pill">★ {item.rating}</span></td>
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