import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchItemById,
  updateItem,
  deleteItem,
  selectSelectedItem,
  selectDetailsStatus,
  selectDetailsError,
  selectMutationStatus,
  selectMutationError,
} from '../store/itemsSlice';
import { fetchDashboardStats } from '../store/dashboardSlice';
import { toggleFavorite, selectFavoriteIds } from '../store/favoritesSlice';
import { useGarageWorkflow } from '../hooks/useGarageWorkflow';
import { PartIcon } from '../components/Card';

const CATEGORY_LABELS = {
  fluids: 'Масла и жидкости',
  engine: 'Двигатель и ТО',
  brakes: 'Тормозная система',
  suspension: 'Подвеска и рулевое',
  electrical: 'Электрика и оптика',
  consumables: 'Расходники и автохимия',
};

export default function ItemDetails() {
  const { k } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const item = useSelector(selectSelectedItem);
  const status = useSelector(selectDetailsStatus);
  const error = useSelector(selectDetailsError);
  const mutationStatus = useSelector(selectMutationStatus);
  const mutationError = useSelector(selectMutationError);
  const favoriteIds = useSelector(selectFavoriteIds);

  const {
    vehicles,
    checkFitment,
    installPart,
    mutationStatus: garageMutStatus,
    feedback,
  } = useGarageWorkflow();

  const [isEditing, setIsEditing] = useState(false);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');

  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [installQty, setInstallQty] = useState(1);

  useEffect(() => {
    const promise = dispatch(fetchItemById(k));
    return () => {
      promise.abort();
    };
  }, [dispatch, k]);

  // Автовыбор первого совместимого авто (или первого в списке)
  useEffect(() => {
    if (!vehicles.length || !item) return;
    if (selectedVehicleId) return;
    const compatible = vehicles.find((v) => checkFitment(item, v).compatible);
    setSelectedVehicleId(String((compatible || vehicles[0]).id));
  }, [vehicles, item, selectedVehicleId, checkFitment]);

  const selectedVehicle = useMemo(
      () => vehicles.find((v) => String(v.id) === String(selectedVehicleId)) || null,
      [vehicles, selectedVehicleId]
  );

  const fitmentCheck = useMemo(
      () => checkFitment(item, selectedVehicle),
      [item, selectedVehicle, checkFitment]
  );

  const startEdit = () => {
    if (!item) return;
    setEditPrice(String(item.price));
    setEditStock(String(item.stock));
    setIsEditing(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
          updateItem({
            id: item.id,
            updates: { price: Number(editPrice), stock: Number(editStock) },
          })
      ).unwrap();
      setIsEditing(false);
      dispatch(fetchDashboardStats({ force: true }));
    } catch {
      // ошибка в mutationError
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteItem(item.id)).unwrap();
      dispatch(fetchDashboardStats({ force: true }));
      navigate('/items');
    } catch {
      // ошибка в mutationError
    }
  };

  const handleQuickInstall = async (e) => {
    e.preventDefault();
    if (!selectedVehicle || !item) return;
    try {
      await installPart({
        vehicleId: selectedVehicle.id,
        partId: item.id,
        quantity: Number(installQty),
        mileage: selectedVehicle.mileage,
      });
    } catch {
      // ошибка отобразится в feedback
    }
  };

  if (status === 'loading') {
    return (
        <div className="card" style={{ padding: '2rem' }}>
          <div className="skeleton-line short" style={{ marginBottom: '1rem' }} />
          <div className="skeleton-line title" style={{ marginBottom: '1rem' }} />
          <div className="skeleton-line" style={{ marginBottom: '0.6rem' }} />
          <div className="skeleton-line medium" />
        </div>
    );
  }

  if (status === 'failed') {
    return (
        <div className="catalog-empty">
          <h3>Деталь не найдена</h3>
          <p>{error}</p>
          <div className="hero-actions">
            <button type="button" onClick={() => dispatch(fetchItemById(k))}>Повторить</button>
            <Link to="/items" className="btn-outline-dark">В каталог</Link>
          </div>
        </div>
    );
  }

  if (!item) return null;

  const isFavorite = favoriteIds.includes(item.id);
  const isAvailable = item.status === 'available';
  const isUniversal = item.fitmentType === 'universal';
  const installTotal = item.price * Number(installQty || 1);

  return (
      <div className="page-stack">
        <div className="details-breadcrumb">
          <button type="button" className="btn-ghost btn-sm" onClick={() => navigate(-1)}>
            ← Назад
          </button>
          <Link to="/items" className="section-link">Все запчасти</Link>
        </div>

        {feedback && (
            <div className={`toast-banner ${feedback.type === 'success' ? 'is-success' : 'is-error'}`}>
              {feedback.text}
            </div>
        )}

        {mutationError && <div className="toast-banner is-error">{mutationError}</div>}

        <div className="details-layout">
          {/* Левая колонка: карточка товара */}
          <section className="card details-main-card">
            <div className={`details-hero ${isUniversal ? 'is-universal' : 'is-specific'}`}>
              <div className="artwork-icon-ring" style={{ width: 92, height: 92 }}>
                <PartIcon category={item.category} size={46} />
              </div>
              <span className="artwork-sku-badge">{item.sku}</span>
              <span className={`stock-pill ${isAvailable ? 'in-stock' : 'out-stock'}`}>
              <span className={`stock-dot ${isAvailable ? 'in-stock' : 'out-stock'}`} />
                {isAvailable ? `В наличии • ${item.stock} шт.` : 'Нет в наличии'}
            </span>
            </div>

            <div className="details-head">
              <div>
                <div className="card-badges-row" style={{ marginBottom: '0.6rem' }}>
                <span className={`fitment-badge ${isUniversal ? 'is-uni' : 'is-spec'}`}>
                  {isUniversal ? 'Универсальное' : `${item.carMake} ${item.carModel}`}
                </span>
                  <span className={`part-type-badge ${item.partType === 'oem' ? 'is-oem' : ''}`}>
                  {item.partType === 'oem' ? 'Оригинал OEM' : 'Аналог Aftermarket'}
                </span>
                  <span className="rating-pill">★ {item.rating} / 5</span>
                </div>
                <h1 style={{ margin: '0 0 0.4rem 0', fontSize: '1.65rem' }}>{item.name}</h1>
                <p className="section-sub">{item.description}</p>
              </div>

              <div className="details-price-box">
                <strong>${Number(item.price).toLocaleString()}</strong>
                <button
                    type="button"
                    className={isFavorite ? '' : 'btn-ghost'}
                    onClick={() => dispatch(toggleFavorite(item.id))}
                >
                  {isFavorite ? '★ В избранном' : '☆ В избранное'}
                </button>
              </div>
            </div>

            {/* 10 характеристик */}
            <div className="specs-grid">
              <div className="spec-cell">
                <span>Артикул (SKU)</span>
                <strong>{item.sku}</strong>
              </div>
              <div className="spec-cell">
                <span>Производитель</span>
                <strong>{item.brand}</strong>
              </div>
              <div className="spec-cell">
                <span>Категория</span>
                <strong>{CATEGORY_LABELS[item.category] || item.category}</strong>
              </div>
              <div className="spec-cell">
                <span>Применимость</span>
                <strong>{isUniversal ? 'Универсальная' : `${item.carMake} ${item.carModel}`}</strong>
              </div>
              <div className="spec-cell">
                <span>Годы выпуска</span>
                <strong>{item.years}</strong>
              </div>
              <div className="spec-cell">
                <span>Тип запчасти</span>
                <strong>{item.partType === 'oem' ? 'OEM (оригинал)' : 'Aftermarket'}</strong>
              </div>
              <div className="spec-cell">
                <span>Остаток на складе</span>
                <strong>{item.stock} шт.</strong>
              </div>
              <div className="spec-cell">
                <span>Гарантия</span>
                <strong>{item.warrantyMonths} мес.</strong>
              </div>
              <div className="spec-cell spec-cell-wide">
                <span>Технические характеристики</span>
                <strong>{item.specs}</strong>
              </div>
            </div>

            {/* Редактирование склада */}
            {isEditing && (
                <form onSubmit={handleUpdate} className="inline-edit-box">
                  <h4>Корректировка цены и остатка</h4>
                  <div className="create-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
                    <label className="field">
                      <span>Цена ($)</span>
                      <input
                          type="number"
                          min="1"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          required
                      />
                    </label>
                    <label className="field">
                      <span>Остаток (шт.)</span>
                      <input
                          type="number"
                          min="0"
                          value={editStock}
                          onChange={(e) => setEditStock(e.target.value)}
                          required
                      />
                    </label>
                  </div>
                  <div className="hero-actions" style={{ marginTop: '1rem' }}>
                    <button type="submit" disabled={mutationStatus === 'loading'}>Сохранить</button>
                    <button type="button" className="btn-ghost" onClick={() => setIsEditing(false)}>Отмена</button>
                  </div>
                </form>
            )}

            <div className="details-footer-actions">
              {!isEditing && (
                  <button type="button" className="btn-ghost" onClick={startEdit}>
                    Редактировать на складе
                  </button>
              )}
              <button
                  type="button"
                  className="btn-danger"
                  onClick={handleDelete}
                  disabled={mutationStatus === 'loading'}
              >
                Удалить из каталога
              </button>
            </div>
          </section>

          {/* Правая колонка: Бизнес-операция установки на авто из гаража */}
          <aside className="card details-install-card">
            <h3 style={{ marginBottom: '0.25rem' }}>Установить на авто</h3>
            <p className="section-sub" style={{ marginBottom: '1.25rem' }}>
              Списывает деталь со склада, проверяет совместимость и фиксирует расход в гараже
            </p>

            {vehicles.length === 0 ? (
                <div className="fav-empty">
                  <p>В гараже пока нет автомобилей.</p>
                  <Link to="/endterm/src/pages/Garage" className="btn-link btn-sm">Открыть гараж</Link>
                </div>
            ) : (
                <form onSubmit={handleQuickInstall} className="install-form">
                  <label className="field">
                    <span>Автомобиль из гаража</span>
                    <select
                        value={selectedVehicleId}
                        onChange={(e) => setSelectedVehicleId(e.target.value)}
                    >
                      {vehicles.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.make} {v.model} ({v.year}) — ост. бюдж. ${Math.max(0, v.budget - v.spent)}
                          </option>
                      ))}
                    </select>
                  </label>

                  {selectedVehicle && (
                      <div className={`compat-box ${fitmentCheck.compatible ? 'is-ok' : 'is-bad'}`}>
                        <strong>{fitmentCheck.compatible ? '✓ Совместимо' : '✕ Несовместимо'}</strong>
                        <span>{fitmentCheck.reason}</span>
                      </div>
                  )}

                  <label className="field">
                    <span>Количество (доступно {item.stock} шт.)</span>
                    <input
                        type="number"
                        min="1"
                        max={Math.max(1, item.stock)}
                        value={installQty}
                        onChange={(e) => setInstallQty(e.target.value)}
                        disabled={!isAvailable}
                        required
                    />
                  </label>

                  <div className="install-summary">
                    <span>Итого к списанию:</span>
                    <strong>${installTotal.toLocaleString()}</strong>
                  </div>

                  <button
                      type="submit"
                      disabled={!isAvailable || !fitmentCheck.compatible || garageMutStatus === 'loading'}
                      style={{ width: '100%' }}
                  >
                    {garageMutStatus === 'loading' ? 'Оформление...' : 'Оформить установку'}
                  </button>

                  <Link to="/endterm/src/pages/Garage" className="btn-outline-dark" style={{ width: '100%', justifyContent: 'center' }}>
                    Перейти в гараж и заказ-наряды →
                  </Link>
                </form>
            )}
          </aside>
        </div>
      </div>
  );
}