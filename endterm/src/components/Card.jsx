import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { toggleFavorite, selectFavoriteIds } from '../store/favoritesSlice';

const CATEGORY_LABELS = {
    fluids: 'Масла и жидкости',
    engine: 'Двигатель и ТО',
    brakes: 'Тормоза',
    suspension: 'Подвеска',
    electrical: 'Электрика',
    consumables: 'Расходники',
};

export function PartIcon({ category, size = 40 }) {
    switch (category) {
        case 'fluids':
            return (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
                    <path d="M12 17a3 3 0 0 0 3-3" strokeLinecap="round" />
                </svg>
            );
        case 'brakes':
            return (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="3.5" />
                    <path d="M12 5.5v1M12 17.5v1M5.5 12h1M17.5 12h1" strokeLinecap="round" strokeWidth="2" />
                </svg>
            );
        case 'engine':
            return (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M4 10h3l2-2h6l2 2h3v7h-3l-2 2H9l-2-2H4v-7z" />
                    <path d="M9 5h6M12 5v3M2 12v3M22 12v3" strokeLinecap="round" />
                </svg>
            );
        case 'suspension':
            return (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M12 3v3M12 18v3M8 6h8M8 18h8" strokeLinecap="round" />
                    <path d="M8.5 8.5l7 2.2-7 2.3 7 2.3-7 2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            );
        case 'electrical':
            return (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" strokeLinejoin="round" />
                </svg>
            );
        default:
            return (
                <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
                </svg>
            );
    }
}

export default function Card({ item }) {
    const dispatch = useDispatch();
    const favoriteIds = useSelector(selectFavoriteIds);
    const isFavorite = favoriteIds.includes(item.id);
    const isAvailable = item.status === 'available';
    const isUniversal = item.fitmentType === 'universal';

    return (
        <article className="catalog-card">
            <div className={`catalog-card-visual ${isUniversal ? 'is-universal' : 'is-specific'}`}>
        <span className={`stock-pill ${isAvailable ? 'in-stock' : 'out-stock'}`}>
          <span className={`stock-dot ${isAvailable ? 'in-stock' : 'out-stock'}`} />
            {isAvailable ? `${item.stock} шт.` : 'Нет'}
        </span>

                <button
                    type="button"
                    className={`fav-icon-btn ${isFavorite ? 'active' : ''}`}
                    onClick={() => dispatch(toggleFavorite(item.id))}
                    aria-label={isFavorite ? 'Убрать из избранного' : 'В избранное'}
                    title={isFavorite ? 'Убрать из избранного' : 'В избранное'}
                >
                    <svg
                        width="17"
                        height="17"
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
                        <PartIcon category={item.category} />
                    </div>
                    <span className="artwork-sku-badge">{item.sku}</span>
                    <span className="artwork-brand-watermark">{item.brand}</span>
                </Link>
            </div>

            <div className="catalog-card-body">
                <div className="catalog-card-meta">
                    <div className="card-badges-row">
            <span className={`fitment-badge ${isUniversal ? 'is-uni' : 'is-spec'}`}>
              {isUniversal ? 'Универсальное' : `${item.carMake} ${item.carModel}`}
            </span>
                        <span className={`part-type-badge ${item.partType === 'oem' ? 'is-oem' : ''}`}>
              {item.partType === 'oem' ? 'OEM' : 'Аналог'}
            </span>
                    </div>
                    <span className="rating-pill">★ {item.rating}</span>
                </div>

                <Link to={`/items/${item.id}`} className="catalog-card-title">
                    {item.name}
                </Link>

                <p className="catalog-card-sub">
                    {CATEGORY_LABELS[item.category] || item.category} • {item.brand}
                </p>

                <p className="catalog-card-desc">{item.specs}</p>

                <div className="catalog-card-footer">
                    <span className="catalog-price">${Number(item.price).toLocaleString()}</span>
                    <Link to={`/items/${item.id}`} className="catalog-detail-link">
                        Подробнее →
                    </Link>
                </div>
            </div>
        </article>
    );
}