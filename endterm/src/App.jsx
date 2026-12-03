import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { AuthProvider, useAuth } from './AuthContext';
import RootLayout from './components/RootLayout';
import PwaStatus from './components/PwaStatus';
import {
  loadUserFavorites,
  selectFavoriteIds,
  selectFavoritesMeta,
} from './store/favoritesSlice';
import { saveFavoritesForUser } from './services/userPreferencesService';

const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const ItemsList = lazy(() => import('./pages/ItemsList'));
const ItemDetails = lazy(() => import('./pages/ItemDetails'));
const Garage = lazy(() => import('./pages/Garage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Profile = lazy(() => import('./pages/Profile'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const Offline = lazy(() => import('./pages/Offline'));
const NotFound = lazy(() => import('./pages/NotFound'));

function AuthFavoritesSync() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const favoriteIds = useSelector(selectFavoriteIds);
  const { activeUid, hydrated, dirtyCount } = useSelector(selectFavoritesMeta);

  const currentUid = user?.uid || null;

  useEffect(() => {
    dispatch(loadUserFavorites(currentUid));
  }, [dispatch, currentUid]);

  useEffect(() => {
    if (!hydrated || dirtyCount === 0 || activeUid !== currentUid) return;
    saveFavoritesForUser(currentUid, favoriteIds);
  }, [favoriteIds, activeUid, currentUid, hydrated, dirtyCount]);

  return null;
}

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="container">Проверка сессии...</div>;
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="container">Загрузка...</div>;
  return user ? <Navigate to="/" replace /> : children;
};

export default function App() {
  return (
      <AuthProvider>
        <AuthFavoritesSync />
        <BrowserRouter>
          <PwaStatus />
          <Suspense fallback={<div className="container">Загрузка страницы...</div>}>
            <Routes>
              <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
              <Route path="/signup" element={<PublicRoute><Signup /></PublicRoute>} />
              <Route path="/offline" element={<Offline />} />

              <Route path="/" element={<RootLayout />}>
                <Route index element={<Home />} />
                <Route path="about" element={<About />} />
                <Route path="items" element={<ItemsList />} />
                <Route path="items/:k" element={<ItemDetails />} />
                <Route
                    path="Dashboard"
                    element={
                      <ProtectedRoute>
                        <Dashboard />
                      </ProtectedRoute>
                    }
                />
                <Route
                    path="garage"
                    element={
                      <ProtectedRoute>
                        <Garage />
                      </ProtectedRoute>
                    }
                />
                <Route
                    path="profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
  );
}