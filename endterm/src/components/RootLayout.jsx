import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { useAuth } from '../AuthContext';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { selectFavoriteIds } from '../store/favoritesSlice';

export default function RootLayout() {
  const { user, logout } = useAuth();
  const isOnline = useOnlineStatus();
  const favoriteIds = useSelector(selectFavoriteIds);
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);
  const shortUser = user?.displayName || user?.email?.split('@')[0] || 'Профиль';

  return (
      <div className="container">
        <nav className="nav">
          <div className="nav-header">
            <NavLink to="/" className="nav-brand" onClick={closeMenu}>
              PartGrid
            </NavLink>

            <span className={`status-pill ${isOnline ? 'online' : 'offline'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </span>

            <button
                type="button"
                className="menu-toggle"
                aria-label="Открыть меню"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          </div>

          <div className={`nav-collapsible ${menuOpen ? 'open' : ''}`}>
            <div className="nav-links">
              <NavLink to="/" end onClick={closeMenu}>Главная</NavLink>
              <NavLink to="/items" onClick={closeMenu}>Каталог</NavLink>
              <NavLink to="/garage" onClick={closeMenu}>Гараж</NavLink>
              <NavLink to="/dashboard" onClick={closeMenu}>Дашборд</NavLink>
              <NavLink to="/about" onClick={closeMenu}>О проекте</NavLink>
            </div>

            <div className="nav-actions">
              {user ? (
                  <>
                    <NavLink to="/profile" className="nav-profile-link" onClick={closeMenu}>
                      {shortUser}
                      {favoriteIds.length > 0 && (
                          <span className="nav-fav-count">★ {favoriteIds.length}</span>
                      )}
                    </NavLink>
                    <button type="button" onClick={handleLogout} className="btn-danger btn-sm">
                      Выйти
                    </button>
                  </>
              ) : (
                  <>
                    <NavLink to="/login" className="nav-profile-link" onClick={closeMenu}>
                      Войти
                    </NavLink>
                    <NavLink to="/signup" className="btn-link btn-sm" onClick={closeMenu}>
                      Регистрация
                    </NavLink>
                  </>
              )}
            </div>
          </div>
        </nav>

        <main className="main-content">
          <Outlet />
        </main>
      </div>
  );
}