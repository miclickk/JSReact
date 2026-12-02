import { useState } from 'react';
import { useAuth } from '../AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NUMBER_REGEX = /\d/;
const SPECIAL_REGEX = /[!@#$%^&*()_\-+=\[\]{};':"\\|,.<>/?~`]/;

function mapFirebaseError(err) {
  switch (err?.code) {
    case 'auth/email-already-in-use':
      return 'Аккаунт с таким email уже зарегистрирован.';
    case 'auth/invalid-email':
      return 'Некорректный формат email адреса.';
    case 'auth/weak-password':
      return 'Слишком слабый пароль.';
    case 'auth/network-request-failed':
      return 'Нет подключения к сети. Проверьте интернет и повторите попытку.';
    default:
      return err?.message || 'Ошибка регистрации. Попробуйте снова.';
  }
}

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const checks = {
    minLength: password.length >= 8,
    hasNumber: NUMBER_REGEX.test(password),
    hasSpecial: SPECIAL_REGEX.test(password),
    matches: password.length > 0 && password === confirmPassword,
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!EMAIL_REGEX.test(email.trim())) {
      return setError('Введите корректный email адрес (например, name@domain.com).');
    }
    if (!checks.minLength || !checks.hasNumber || !checks.hasSpecial) {
      return setError(
          'Пароль должен содержать минимум 8 символов, хотя бы одну цифру и один спецсимвол (!@#$%^&*).'
      );
    }
    if (!checks.matches) {
      return setError('Пароли не совпадают.');
    }

    try {
      setSubmitting(true);
      await signup(email.trim(), password);
      navigate('/profile');
    } catch (err) {
      setError(mapFirebaseError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
      <div className="login-layout">
        <div className="login-left">
          <div className="form-container">
            <h2 style={{ fontSize: '1.85rem', marginBottom: '0.4rem' }}>Создать аккаунт</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.75rem' }}>
              Получите доступ к гаражу, заказ-нарядам и облачному избранному
            </p>

            {error && <div className="form-error">{error}</div>}

            <form onSubmit={handleSubmit} noValidate>
              <input
                  type="email"
                  placeholder="Email адрес"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={submitting}
                  required
              />
              <input
                  type="password"
                  placeholder="Пароль"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={submitting}
                  required
              />
              <input
                  type="password"
                  placeholder="Подтвердите пароль"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  disabled={submitting}
                  required
              />

              <ul className="password-rules">
                <li className={checks.minLength ? 'ok' : ''}>
                  {checks.minLength ? '✓' : '○'} Минимум 8 символов
                </li>
                <li className={checks.hasNumber ? 'ok' : ''}>
                  {checks.hasNumber ? '✓' : '○'} Хотя бы одна цифра (0–9)
                </li>
                <li className={checks.hasSpecial ? 'ok' : ''}>
                  {checks.hasSpecial ? '✓' : '○'} Хотя бы один спецсимвол (!@#$%...)
                </li>
                <li className={checks.matches ? 'ok' : ''}>
                  {checks.matches ? '✓' : '○'} Пароли совпадают
                </li>
              </ul>

              <button type="submit" disabled={submitting}>
                {submitting ? 'Создание аккаунта...' : 'Зарегистрироваться'}
              </button>
            </form>

            <p style={{ textAlign: 'center', marginTop: '1.75rem', color: 'var(--text-muted)' }}>
              Уже есть аккаунт?{' '}
              <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600, textDecoration: 'none' }}>
                Войти
              </Link>
            </p>
          </div>
        </div>

        <div className="login-right">
          <h1 style={{ fontSize: '3.2rem', margin: '0 0 1rem 0' }}>PartGrid</h1>
          <p style={{ fontSize: '1.15rem', opacity: 0.85, maxWidth: '420px', lineHeight: 1.65 }}>
            Каталог из 250+ автозапчастей и расходников, персональный гараж и контроль бюджета обслуживания с офлайн-доступом.
          </p>
        </div>
      </div>
  );
}