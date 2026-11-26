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

export default function Profile() {
  const { user } = useAuth();
  const isOnline = useOnlineStatus();
  const dispatch = useDispatch();
  const [copied, setCopied] = useState(false);

  const data = useSelector(selectProfileUser);
  const status = useSelector(selectProfileStatus);
  const error = useSelector(selectProfileError);
  const favoriteItems = useSelector(selectFavoriteItems);

  useEffect(() => {
    dispatch(fetchProfileUser());
    dispatch(fetchDashboardStats());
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
    const source = user?.displayName || user?.email || 'SH';
    return source.slice(0, 2).toUpperCase();
  }, [user]);

  const handleCopyUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard недоступен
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
                {isOnline ? 'Сессия активна' : 'Офлайн-кэш'}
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
        </div>
      </section>

      {!isOnline && (
        <div className="cache-badge" style={{ marginBottom: 0 }}>
          Вы просматриваете кэшированные данные (нет подключения к сети)
        </div>
      )}

      {/* Основная сетка */}
      <div className="profile-grid">
        {/* Левая колонка: Избранное */}
        <section className="card">
          <div className="profile-card-head">
            <div>
              <h3>Избранные товары ({favoriteItems.length})</h3>
              <p className="section-sub">Сохраняется в Redux + localStorage</p>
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
              <p>В вашей подборке пока нет товаров. Добавляйте нужные позиции прямо со страницы товара.</p>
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
                      {item.brand} • {item.category === 'electronics' ? 'Электроника' : 'Мебель'} • ★ {item.rating}
                    </span>
                  </div>

                  <div className="fav-row-actions">
                    <span className="fav-row-price">${item.price}</span>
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

        {/* Правая колонка: Синхронизация API */}
        <section className="card">
          <div className="profile-card-head">
            <div>
              <h3>Синхронизация API</h3>
              <p className="section-sub">Данные из публичного эндпоинта</p>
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
                <span>Сотрудник</span>
                <strong>{data.name}</strong>
              </div>
              {data.username && (
                <div className="api-info-row">
                  <span>Никнейм</span>
                  <strong>@{data.username}</strong>
                </div>
              )}
              {data.company?.name && (
                <div className="api-info-row">
                  <span>Компания</span>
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
                <span>Контакт</span>
                <strong>{data.website}</strong>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}