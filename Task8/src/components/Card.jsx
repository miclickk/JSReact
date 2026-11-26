import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite, selectFavoriteIds } from '../store/favoritesSlice';

function ItemIcon({ item }) {
  const name = (item.name || '').toLowerCase();

  if (name.includes('ноутбук') || name.includes('macbook') || name.includes('подставка')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M2 19h20" strokeLinecap="round" />
      </svg>
    );
  }
  if (name.includes('монитор') || name.includes('лампа')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8M12 17v4" strokeLinecap="round" />
      </svg>
    );
  }
  if (name.includes('клавиатур')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" strokeLinecap="round" strokeWidth="1.8" />
      </svg>
    );
  }
  if (name.includes('мыш')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="6" y="3" width="12" height="18" rx="6" />
        <path d="M12 7v4" strokeLinecap="round" />
      </svg>
    );
  }
  if (name.includes('наушник')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
        <rect x="2" y="13" width="4" height="7" rx="2" />
        <rect x="18" y="13" width="4" height="7" rx="2" />
      </svg>
    );
  }
  if (name.includes('микрофон')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="9" y="2" width="6" height="11" rx="3" />
        <path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" strokeLinecap="round" />
      </svg>
    );
  }
  if (name.includes('камера')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <circle cx="12" cy="10" r="6" />
        <circle cx="12" cy="10" r="2.5" />
        <path d="M7 20h10M12 16v4" strokeLinecap="round" />
      </svg>
    );
  }
  if (name.includes('видеокарт') || name.includes('rtx')) {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <circle cx="8.5" cy="12" r="3" />
        <circle cx="15.5" cy="12" r="3" />
      </svg>
    );
  }
  if (item.category === 'furniture') {
    return (
      <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M5 12V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v5" />
        <path d="M3 12h18v5H3zM6 17v3M18 17v3" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
      <path d="M12 12l8-4.5M12 12v9M12 12L4 7.5" />
    </svg>
  );
}

export default function Card({ item }) {
  const dispatch = useDispatch();
  const favoriteIds = useSelector(selectFavoriteIds);
  const isFavorite = favoriteIds.includes(item.id);
  const isAvailable = item.status === 'available';

  return (
    <article className="catalog-card">
      {/* Верхний визуальный блок */}
      <div className={`catalog-card-visual ${item.category === 'furniture' ? 'is-furniture' : 'is-electronics'}`}>
        <span className={`stock-pill ${isAvailable ? 'in-stock' : 'out-stock'}`}>
          <span className={`stock-dot ${isAvailable ? 'in-stock' : 'out-stock'}`} />
          {isAvailable ? `В наличии • ${item.stock} шт.` : 'Нет в наличии'}
        </span>

        <button
          type="button"
          className={`fav-icon-btn ${isFavorite ? 'active' : ''}`}
          onClick={() => dispatch(toggleFavorite(item.id))}
          aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
          title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={isFavorite ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>

        <Link to={`/items/${item.id}`} className="catalog-card-artwork" tabIndex={-1}>
          <div className="artwork-icon-ring">
            <ItemIcon item={item} />
          </div>
          <span className="artwork-brand-watermark">{item.brand}</span>
        </Link>
      </div>

      {/* Контент карточки */}
      <div className="catalog-card-body">
        <div className="catalog-card-meta">
          <span className="catalog-card-cat">
            {item.category === 'electronics' ? 'Электроника' : 'Мебель'} • {item.brand}
          </span>
          <span className="rating-pill">★ {item.rating}</span>
        </div>

        <Link to={`/items/${item.id}`} className="catalog-card-title">
          {item.name}
        </Link>

        <p className="catalog-card-desc">{item.description}</p>

        <div className="catalog-card-footer">
          <div className="catalog-price-wrap">
            <span className="catalog-price">${Number(item.price).toLocaleString()}</span>
          </div>
          <Link to={`/items/${item.id}`} className="catalog-detail-link">
            Подробнее →
          </Link>
        </div>
      </div>
    </article>
  );
}