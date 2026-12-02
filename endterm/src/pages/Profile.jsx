import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useAuth } from '../AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import {
  fetchProfileUser,
  toggleFavorite,
  clearFavorites,
  selectProfileUser,
  selectProfileStatus,
  selectProfileError,
  selectFavoriteItems,
} from '../store/favoritesSlice';
import { fetchDashboardStats } from '../store/dashboardSlice';
import {
  fetchVehicles,
  fetchOrders,
  selectOrders,
  selectGarageSummary,
} from '../store/garageSlice';

export default function Profile() {
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  const dispatch = useDispatch();
  const [copied, setCopied] = useState(false);

  const data = useSelector(selectProfileUser);
  const status = useSelector(selectProfileStatus);
  const error = useSelector(selectProfileError);
  const favoriteItems = useSelector(selectFavoriteItems);
  const orders = useSelector(selectOrders);
  const garageSummary = useSelector(selectGarageSummary);

  useEffect(() => {
    dispatch(fetchProfileUser());
    dispatch(fetchDashboardStats());
    dispatch(fetchVehicles());
    dispatch(fetchOrders());
  }, [dispatch]);

  const favoritesTotal = useMemo(
      () => favoriteItems.reduce((sum, item) => sum + item.price, 0),
      [favoriteItems]
  );

  const displayName = useMemo(() => {
    if (user?.displayName) return user.displayName;
    if (user?.email) {
      const prefix = user.email.split('@')[0];
      return prefix.charAt(0).toUpperCase() + prefix.slice(1);
    }
    return 'Пользователь';
  }, [user]);

  const initials = useMemo(() => {
    const source = user?.displayName || user?.email || 'PG';
    return source.slice(0, 2).toUpperCase();
  }, [user]);

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  return (
      <div className="page-stack">
        {/* Шапка профиля */}
        <section className="profile-banner">
          <div className="profile-identity">
            <div className="profile-avatar">
              {initials}
              <span className={`profile-avatar-dot ${isOnline ? 'online' : 'offline'}`} />
            </div>

            <div>
              <h1 className="profile-name">{displayName}</h1>
              <p className="profile-email">{user?.email || 'Нет email'}</p>

              <div className="profile-meta-row">
                {user?.uid && (
                    <button type="button" className="uid-chip" onClick={handleCopyUid} title="Скопировать UID">
                      <span>UID: {user.uid.slice(0, 12)}…</span>
                      <span>{copied ? '✓' : 'Копировать'}</span>
                    </button>
                )}
                <span className="hero-pill" style={{ marginBottom: 0 }}>
                <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
                  {isOnline ? 'Firestore Sync (uid)' : 'Локальный кэш (uid)'}
              </span>
              </div>
            </div>
          </div>

          <div className="profile-summary-stats">
            <div className="profile-stat-chip">
              <strong>{favoriteItems.length}</strong>
              <span>в избранном</span>
            </div>
            <div className="profile-stat-chip">
              <strong>${favoritesTotal.toLocaleString()}</strong>
              <span>сумма подборки</span>
            </div>
            <div className="profile-stat-chip">
              <strong>{garageSummary.totalVehicles}</strong>
              <span>авто в гараже</span>
            </div>
          </div>
        </section>

        {!isOnline && (
            <div className="cache-badge" style={{ marginBottom: 0 }}>
              Вы просматриваете кэшированные данные профиля (нет подключения к сети)
            </div>
        )}

        {/* Основная сетка */}
        <div className="profile-grid">
          {/* Левая колонка: Избранные запчасти */}
          <section className="card">
            <div className="profile-card-head">
              <div>
                <h3>Избранные запчасти ({favoriteItems.length})</h3>
                <p className="section-sub">Привязано к вашему аккаунту (Firestore + кэш)</p>
              </div>
              {favoriteItems.length > 0 && (
                  <button
                      type="button"
                      className="btn-ghost btn-sm"
                      onClick={() => dispatch(clearFavorites())}
                  >
                    Очистить всё
                  </button>
              )}
            </div>

            {favoriteItems.length === 0 ? (
                <div className="fav-empty">
                  <p>В избранном пока пусто. Отмечайте нужные масла, фильтры и узлы звёздочкой в каталоге.</p>
                  <Link to="/items" className="btn-link btn-sm">
                    Перейти в каталог
                  </Link>
                </div>
            ) : (
                <div className="fav-list">
                  {favoriteItems.map((item) => (
                      <div key={item.id} className="fav-row">
                        <div className="fav-row-main">
                          <Link to={`/items/${item.id}`} className="fav-row-title">
                            {item.name}
                          </Link>
                          <span className="fav-row-meta">
                      {item.sku} • {item.brand} •{' '}
                            {item.fitmentType === 'universal' ? 'Универсальное' : `${item.carMake} ${item.carModel}`}
                    </span>
                        </div>

                        <div className="fav-row-actions">
                          <span className="fav-row-price">${item.price.toLocaleString()}</span>
                          <button
                              type="button"
                              className="btn-danger btn-sm"
                              onClick={() => dispatch(toggleFavorite(item.id))}
                          >
                            Убрать
                          </button>
                        </div>
                      </div>
                  ))}
                </div>
            )}
          </section>

          {/* Правая колонка: Активность гаража + Синхронизация API */}
          <div className="dash-col">
            <section className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Моя активность в гараже</h3>
                  <p className="section-sub">Последние заказ-наряды и бюджет ТО</p>
                </div>
                <Link to="/garage" className="section-link">В гараж →</Link>
              </div>

              <div className="api-info-list" style={{ marginBottom: '1rem' }}>
                <div className="api-info-row">
                  <span>Потрачено на ТО</span>
                  <strong>${garageSummary.totalSpent.toLocaleString()}</strong>
                </div>
                <div className="api-info-row">
                  <span>Активных установок</span>
                  <strong>{garageSummary.installedOrdersCount}</strong>
                </div>
              </div>

              {orders.length === 0 ? (
                  <p className="section-sub">Заказ-нарядов пока нет.</p>
              ) : (
                  <div className="alert-list">
                    {orders.slice(0, 3).map((ord) => (
                        <Link key={ord.id} to={`/items/${ord.partId}`} className="alert-row">
                          <div className="alert-row-info">
                            <span className="alert-name">{ord.partName}</span>
                            <span className="alert-brand">{ord.vehicleName} • ${ord.totalCost}</span>
                          </div>
                          <span className={`order-status-pill is-${ord.status}`}>
                      {ord.status === 'installed' ? 'Установлено' : 'Возврат'}
                    </span>
                        </Link>
                    ))}
                  </div>
              )}
            </section>

            <section className="card">
              <div className="profile-card-head">
                <div>
                  <h3>Синхронизация API</h3>
                  <p className="section-sub">Внешний эндпоинт jsonplaceholder</p>
                </div>
                <button
                    type="button"
                    className="btn-ghost btn-sm"
                    onClick={() => dispatch(fetchProfileUser({ force: true }))}
                    disabled={status === 'loading'}
                >
                  {status === 'loading' ? 'Обновление...' : 'Обновить'}
                </button>
              </div>

              {status === 'loading' && !data && (
                  <p className="section-sub">Синхронизация профиля...</p>
              )}

              {status === 'failed' && (
                  <div className="fav-empty">
                    <p style={{ color: 'var(--danger)' }}>{error || 'Сбой подключения.'}</p>
                    <button
                        type="button"
                        className="btn-sm"
                        onClick={() => dispatch(fetchProfileUser({ force: true }))}
                    >
                      Повторить запрос
                    </button>
                  </div>
              )}

              {data && (
                  <div className="api-info-list">
                    <div className="api-info-row">
                      <span>Менеджер сервиса</span>
                      <strong>{data.name}</strong>
                    </div>
                    {data.company?.name && (
                        <div className="api-info-row">
                          <span>Сервисный центр</span>
                          <strong>{data.company.name}</strong>
                        </div>
                    )}
                    {data.address?.city && (
                        <div className="api-info-row">
                          <span>Город</span>
                          <strong>{data.address.city}</strong>
                        </div>
                    )}
                    <div className="api-info-row">
                      <span>Сайт</span>
                      <strong>{data.website}</strong>
                    </div>
                  </div>
              )}
            </section>
          </div>
        </div>
      </div>
  );
}