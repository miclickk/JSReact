import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchDashboardStats,
  setDashboardCategory,
  selectDashboardCategory,
  selectDashboardStatus,
  selectDashboardError,
  selectDashboardMetrics,
} from '../store/dashboardSlice';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export default function Dashboard() {
  const dispatch = useDispatch();
  const isOnline = useOnlineStatus();

  const filterCat = useSelector(selectDashboardCategory);
  const status = useSelector(selectDashboardStatus);
  const error = useSelector(selectDashboardError);
  const metrics = useSelector(selectDashboardMetrics);

  useEffect(() => {
    dispatch(fetchDashboardStats());
  }, [dispatch]);

  const isLoading = status === 'loading' && metrics.totalItems === 0;
  const isFetching = status === 'loading';

  if (isLoading) return <div>Загрузка статистики...</div>;
  if (status === 'failed') {
    return (
      <div className="card">
        <p style={{ color: '#ef4444' }}>Ошибка загрузки данных дашборда: {error}</p>
        <button onClick={() => dispatch(fetchDashboardStats({ force: true }))}>
          Повторить
        </button>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', gap: '1rem', flexWrap: 'wrap' }}>
        <h2 style={{ margin: 0 }}>Дашборд аналитики</h2>
        <button
          onClick={() => dispatch(fetchDashboardStats({ force: true }))}
          disabled={isFetching}
        >
          {isFetching ? 'Обновление...' : 'Обновить данные'}
        </button>
      </div>

      {!isOnline && (
        <div className="cache-badge">
          Вы просматриваете кэшированные данные (нет сети)
        </div>
      )}

      <div className="controls">
        <label>Фильтр статистики по категории: </label>
        <select
          value={filterCat}
          onChange={(e) => dispatch(setDashboardCategory(e.target.value))}
        >
          <option value="">Все</option>
          <option value="electronics">Электроника</option>
          <option value="furniture">Мебель</option>
        </select>
      </div>

      <div className="dashboard-grid">
        <div className="stat-box">Всего товаров: <strong>{metrics.totalItems}</strong></div>
        <div className="stat-box">Средняя цена: <strong>${metrics.avgPrice}</strong></div>
        <div className="stat-box">Нет в наличии: <strong>{metrics.outOfStock}</strong></div>
        <div className="stat-box">Высокий рейтинг (&gt;4): <strong>{metrics.topRated}</strong></div>
      </div>

      <div style={{ marginTop: '20px' }} className="dashboard-grid">
        <div className="card">
          <h3>Разбивка по категориям (Общая)</h3>
          <p>Электроника: {metrics.electronicsCount}</p>
          <p>Мебель: {metrics.furnitureCount}</p>
        </div>
      </div>
    </div>
  );
}