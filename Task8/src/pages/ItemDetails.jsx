import { useParams, Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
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

  // Локальный стейт для формы редактирования
  const [isEditing, setIsEditing] = useState(false);
  const [editPrice, setEditPrice] = useState('');
  const [editStock, setEditStock] = useState('');

  useEffect(() => {
    const promise = dispatch(fetchItemById(k));
    return () => {
      promise.abort();
    };
  }, [dispatch, k]);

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
    }
  };

  const handleDelete = async () => {
    try {
      await dispatch(deleteItem(item.id)).unwrap();
      dispatch(fetchDashboardStats({ force: true }));
      navigate('/items');
    } catch {
    }
  };

  if (status === 'loading') return <div>Загрузка...</div>;
  if (status === 'failed') {
    return (
      <div className="card" style={{ maxWidth: '600px' }}>
        <p style={{ color: '#ef4444' }}>Ошибка: {error}</p>
        <button onClick={() => dispatch(fetchItemById(k))} style={{ marginRight: '10px' }}>
          Повторить
        </button>
        <Link to="/items"><button>Все товары</button></Link>
      </div>
    );
  }
  if (!item) return null;

  const isFavorite = favoriteIds.includes(item.id);

  return (
    <div className="card" style={{ maxWidth: '600px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
        <h2 style={{ margin: 0 }}>{item.name}</h2>
        <button onClick={() => dispatch(toggleFavorite(item.id))}>
          {isFavorite ? '★ В избранном' : '☆ В избранное'}
        </button>
      </div>

      {mutationError && <p style={{ color: '#ef4444' }}>{mutationError}</p>}

      <ul>
        <li><strong>ID:</strong> {item.id}</li>
        <li><strong>Категория:</strong> {item.category}</li>
        <li><strong>Статус:</strong> {item.status === 'available' ? 'В наличии' : 'Нет в наличии'}</li>
        <li><strong>Цена:</strong> ${item.price}</li>
        <li><strong>Бренд:</strong> {item.brand}</li>
        <li><strong>Рейтинг:</strong> {item.rating} / 5</li>
        <li><strong>Остаток:</strong> {item.stock} шт.</li>
      </ul>
      <p>{item.description}</p>

      {isEditing && (
        <form onSubmit={handleUpdate} style={{ marginTop: '1rem', padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
          <h4 style={{ marginTop: 0 }}>Редактировать товар</h4>
          <div className="controls">
            <input
              type="number"
              min="0"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              placeholder="Цена ($)"
              required
            />
            <input
              type="number"
              min="0"
              value={editStock}
              onChange={(e) => setEditStock(e.target.value)}
              placeholder="Остаток (шт.)"
              required
            />
          </div>
          <button type="submit" disabled={mutationStatus === 'loading'} style={{ marginRight: '8px' }}>
            Сохранить
          </button>
          <button type="button" onClick={() => setIsEditing(false)}>Отмена</button>
        </form>
      )}

      <div style={{ marginTop: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <button onClick={() => window.history.back()}>Назад</button>
        <Link to="/items"><button>Все товары</button></Link>
        {!isEditing && <button onClick={startEdit}>Редактировать</button>}
        <button
          onClick={handleDelete}
          className="btn-danger"
          disabled={mutationStatus === 'loading'}
        >
          Удалить
        </button>
      </div>
    </div>
  );
}