import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGarageWorkflow } from '../hooks/useGarageWorkflow';
import { getCatalogFiltersMeta } from '../services/partsService';

const STATUS_LABELS = {
    active: 'На ходу',
    service: 'На плановом ТО',
    repair: 'В ремонте',
};

export default function Garage() {
    const {
        vehicles,
        vehiclesStatus,
        vehiclesError,
        orders,
        mutationStatus,
        summary,
        allParts,
        feedback,
        clearFeedback,
        getCompatibleParts,
        checkFitment,
        addVehicle,
        editVehicle,
        removeVehicle,
        installPart,
        returnOrder,
    } = useGarageWorkflow();

    const meta = useMemo(() => getCatalogFiltersMeta(), []);

    // Форма создания/редактирования авто
    const [showVehicleForm, setShowVehicleForm] = useState(false);
    const [editingVehicleId, setEditingVehicleId] = useState(null);
    const [vehicleForm, setVehicleForm] = useState({
        make: 'Toyota',
        model: 'Camry XV70',
        year: '2021',
        mileage: '50000',
        plate: '',
        budget: '1500',
        status: 'active',
        notes: '',
    });
    const [formValidationError, setFormValidationError] = useState('');

    // Форма заказ-наряда (бизнес-операция)
    const [orderVehicleId, setOrderVehicleId] = useState('');
    const [orderPartId, setOrderPartId] = useState('');
    const [onlyCompatible, setOnlyCompatible] = useState(true);
    const [orderQty, setOrderQty] = useState('1');
    const [orderMileage, setOrderMileage] = useState('');

    const activeVehicleId = orderVehicleId || (vehicles[0] ? String(vehicles[0].id) : '');
    const selectedVehicle = useMemo(
        () => vehicles.find((v) => String(v.id) === String(activeVehicleId)) || null,
        [vehicles, activeVehicleId]
    );

    const selectableParts = useMemo(() => {
        if (!selectedVehicle) return [];
        if (onlyCompatible) {
            return getCompatibleParts(selectedVehicle.id);
        }
        return allParts.filter((p) => p.stock > 0);
    }, [selectedVehicle, onlyCompatible, getCompatibleParts, allParts]);

    const activePartId = useMemo(() => {
        if (selectableParts.some((p) => String(p.id) === String(orderPartId))) {
            return orderPartId;
        }
        return selectableParts[0] ? String(selectableParts[0].id) : '';
    }, [selectableParts, orderPartId]);

    const selectedPart = useMemo(
        () => allParts.find((p) => String(p.id) === String(activePartId)) || null,
        [allParts, activePartId]
    );

    const fitment = useMemo(
        () => checkFitment(selectedPart, selectedVehicle),
        [selectedPart, selectedVehicle, checkFitment]
    );

    const formModels = useMemo(
        () => meta.modelsByMake[vehicleForm.make] || [],
        [vehicleForm.make, meta]
    );

    const openCreateVehicle = () => {
        setEditingVehicleId(null);
        setFormValidationError('');
        setVehicleForm({
            make: 'Toyota',
            model: meta.modelsByMake.Toyota?.[0] || '',
            year: '2021',
            mileage: '45000',
            plate: '',
            budget: '1500',
            status: 'active',
            notes: '',
        });
        setShowVehicleForm(true);
    };

    const openEditVehicle = (v) => {
        setEditingVehicleId(v.id);
        setFormValidationError('');
        setVehicleForm({
            make: v.make,
            model: v.model,
            year: String(v.year),
            mileage: String(v.mileage),
            plate: v.plate,
            budget: String(v.budget),
            status: v.status,
            notes: v.notes || '',
        });
        setShowVehicleForm(true);
    };

    const handleVehicleSubmit = async (e) => {
        e.preventDefault();
        setFormValidationError('');

        const yearNum = Number(vehicleForm.year);
        const budgetNum = Number(vehicleForm.budget);
        if (yearNum < 1990 || yearNum > 2027) {
            setFormValidationError('Год выпуска должен быть от 1990 до 2027');
            return;
        }
        if (budgetNum <= 0) {
            setFormValidationError('Бюджет должен быть больше $0');
            return;
        }

        try {
            if (editingVehicleId) {
                await editVehicle(editingVehicleId, vehicleForm);
            } else {
                await addVehicle(vehicleForm);
            }
            setShowVehicleForm(false);
            setEditingVehicleId(null);
        } catch {
            // feedback уже показан хуком
        }
    };

    const handleInstallSubmit = async (e) => {
        e.preventDefault();
        if (!selectedVehicle || !selectedPart) return;
        try {
            await installPart({
                vehicleId: selectedVehicle.id,
                partId: selectedPart.id,
                quantity: Number(orderQty),
                mileage: orderMileage ? Number(orderMileage) : selectedVehicle.mileage,
            });
            setOrderQty('1');
            setOrderMileage('');
        } catch {
            // ошибка в feedback
        }
    };

    if (vehiclesStatus === 'loading' && vehicles.length === 0) {
        return <div className="card">Загрузка гаража...</div>;
    }

    if (vehiclesStatus === 'failed') {
        return (
            <div className="catalog-empty">
                <h3>Ошибка загрузки гаража</h3>
                <p>{vehiclesError}</p>
            </div>
        );
    }

    return (
        <div className="page-stack">
            {/* Шапка */}
            <header className="catalog-header">
                <div>
                    <div className="catalog-title-row">
                        <h1>Гараж и заказ-наряды</h1>
                        <span className="tag-pill">{summary.totalVehicles} авто</span>
                    </div>
                    <p className="section-sub">
                        Управляйте парком автомобилей, контролируйте бюджет ТО и оформляйте установку или возврат запчастей со склада.
                    </p>
                </div>

                <button type="button" onClick={openCreateVehicle}>
                    + Добавить автомобиль
                </button>
            </header>

            {/* Уведомление об успехе/ошибке */}
            {feedback && (
                <div className={`toast-banner ${feedback.type === 'success' ? 'is-success' : 'is-error'}`}>
                    <span>{feedback.text}</span>
                    <button type="button" className="toast-close" onClick={clearFeedback}>×</button>
                </div>
            )}

            {/* Сводка по гаражу */}
            <section className="dash-kpi-grid">
                <div className="kpi-card kpi-card-dark">
                    <div className="kpi-head">
                        <span>Общий бюджет ТО</span>
                        <span className="kpi-badge-dark">Остаток ${summary.budgetRemaining.toLocaleString()}</span>
                    </div>
                    <strong className="kpi-value">${summary.totalBudget.toLocaleString()}</strong>
                    <span className="kpi-foot">Потрачено: <strong>${summary.totalSpent.toLocaleString()}</strong></span>
                </div>

                <div className="kpi-card">
                    <div className="kpi-head"><span>Машин в гараже</span></div>
                    <strong className="kpi-value">{summary.totalVehicles}</strong>
                    <span className="kpi-foot">На ТО / ремонте: {summary.serviceCount}</span>
                </div>

                <div className="kpi-card">
                    <div className="kpi-head"><span>Активных установок</span></div>
                    <strong className="kpi-value">{summary.installedOrdersCount}</strong>
                    <span className="kpi-foot">Всего операций в журнале: {summary.totalOrdersCount}</span>
                </div>

                <div className="kpi-card">
                    <div className="kpi-head"><span>Склад запчастей</span></div>
                    <strong className="kpi-value">{allParts.length}</strong>
                    <span className="kpi-foot">Синхронизирован с гаражом</span>
                </div>
            </section>

            {/* Форма создания / редактирования авто */}
            {showVehicleForm && (
                <form onSubmit={handleVehicleSubmit} className="create-panel">
                    <div className="create-panel-head">
                        <div>
                            <h3>{editingVehicleId ? 'Редактировать автомобиль' : 'Новый автомобиль в гараж'}</h3>
                            <p className="section-sub">Совместимость деталей подбирается автоматически по марке и модели</p>
                        </div>
                        <button type="button" className="btn-ghost btn-sm" onClick={() => setShowVehicleForm(false)}>
                            Отмена
                        </button>
                    </div>

                    {formValidationError && <p className="form-error">{formValidationError}</p>}

                    <div className="create-grid">
                        <label className="field">
                            <span>Марка *</span>
                            <select
                                value={vehicleForm.make}
                                onChange={(e) => {
                                    const nextMake = e.target.value;
                                    setVehicleForm({
                                        ...vehicleForm,
                                        make: nextMake,
                                        model: meta.modelsByMake[nextMake]?.[0] || '',
                                    });
                                }}
                            >
                                {meta.makes.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </label>

                        <label className="field">
                            <span>Модель *</span>
                            <select
                                value={vehicleForm.model}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, model: e.target.value })}
                            >
                                {formModels.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>
                        </label>

                        <label className="field">
                            <span>Год выпуска *</span>
                            <input
                                type="number"
                                min="1990"
                                max="2027"
                                value={vehicleForm.year}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, year: e.target.value })}
                                required
                            />
                        </label>

                        <label className="field">
                            <span>Пробег (км) *</span>
                            <input
                                type="number"
                                min="0"
                                value={vehicleForm.mileage}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, mileage: e.target.value })}
                                required
                            />
                        </label>

                        <label className="field">
                            <span>Госномер / VIN</span>
                            <input
                                placeholder="777 ABC 02"
                                value={vehicleForm.plate}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, plate: e.target.value })}
                            />
                        </label>

                        <label className="field">
                            <span>Бюджет на обслуживание ($) *</span>
                            <input
                                type="number"
                                min="50"
                                value={vehicleForm.budget}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, budget: e.target.value })}
                                required
                            />
                        </label>

                        <label className="field">
                            <span>Статус</span>
                            <select
                                value={vehicleForm.status}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, status: e.target.value })}
                            >
                                <option value="active">На ходу</option>
                                <option value="service">На плановом ТО</option>
                                <option value="repair">В ремонте</option>
                            </select>
                        </label>

                        <label className="field field-full">
                            <span>Заметки по ТО</span>
                            <input
                                placeholder="Например: замена масла каждые 7 000 км"
                                value={vehicleForm.notes}
                                onChange={(e) => setVehicleForm({ ...vehicleForm, notes: e.target.value })}
                            />
                        </label>
                    </div>

                    <div className="create-actions">
                        <button type="submit" disabled={mutationStatus === 'loading'}>
                            {mutationStatus === 'loading'
                                ? 'Сохранение...'
                                : editingVehicleId
                                    ? 'Сохранить изменения'
                                    : 'Добавить в гараж'}
                        </button>
                    </div>
                </form>
            )}

            {/* Основная сетка: Карточки авто + Бизнес-операция установки */}
            <div className="garage-main-grid">
                {/* Левая колонка: Список автомобилей */}
                <section>
                    <div className="section-head">
                        <div>
                            <h2>Мои автомобили</h2>
                            <p className="section-sub">Кликните «Подбор деталей», чтобы открыть каталог с фильтром под машину</p>
                        </div>
                    </div>

                    {vehicles.length === 0 ? (
                        <div className="catalog-empty">
                            <h3>Гараж пуст</h3>
                            <p>Добавьте первый автомобиль, чтобы планировать ТО и устанавливать запчасти.</p>
                            <button type="button" onClick={openCreateVehicle}>+ Добавить автомобиль</button>
                        </div>
                    ) : (
                        <div className="vehicle-grid">
                            {vehicles.map((v) => {
                                const budgetPct = Math.min(100, Math.round((v.spent / Math.max(1, v.budget)) * 100));
                                const remaining = Math.max(0, v.budget - v.spent);
                                return (
                                    <article key={v.id} className="card vehicle-card">
                                        <div className="vehicle-card-top">
                                            <div>
                        <span className={`vehicle-status-pill is-${v.status}`}>
                          {STATUS_LABELS[v.status] || v.status}
                        </span>
                                                <h3>{v.make} {v.model}</h3>
                                                <p className="vehicle-sub">
                                                    {v.year} г. • {Number(v.mileage).toLocaleString()} км • <code>{v.plate}</code>
                                                </p>
                                            </div>
                                        </div>

                                        {v.notes && <p className="vehicle-notes">{v.notes}</p>}

                                        <div className="budget-meter">
                                            <div className="budget-meter-head">
                                                <span>Бюджет ТО</span>
                                                <strong>${v.spent.toLocaleString()} / ${v.budget.toLocaleString()}</strong>
                                            </div>
                                            <div className="bar-track">
                                                <div
                                                    className="bar-fill"
                                                    style={{
                                                        width: `${budgetPct}%`,
                                                        background: budgetPct > 85 ? 'var(--danger)' : 'var(--accent)',
                                                    }}
                                                />
                                            </div>
                                            <span className="budget-left">Доступно: ${remaining.toLocaleString()}</span>
                                        </div>

                                        <div className="vehicle-card-actions">
                                            <Link
                                                to={`/items?carMake=${encodeURIComponent(v.make)}&carModel=${encodeURIComponent(v.model)}`}
                                                className="btn-ghost btn-sm"
                                            >
                                                Подобрать детали
                                            </Link>
                                            <button
                                                type="button"
                                                className="btn-ghost btn-sm"
                                                onClick={() => openEditVehicle(v)}
                                            >
                                                Изменить
                                            </button>
                                            <button
                                                type="button"
                                                className="btn-danger btn-sm"
                                                onClick={() => removeVehicle(v.id)}
                                                disabled={mutationStatus === 'loading'}
                                            >
                                                Удалить
                                            </button>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}
                </section>

                {/* Правая колонка: Бизнес-операция (Заказ-наряд) */}
                <aside className="card order-builder-card">
                    <h2 style={{ margin: '0 0 0.25rem 0', fontSize: '1.25rem' }}>Оформить установку детали</h2>
                    <p className="section-sub" style={{ marginBottom: '1.25rem' }}>
                        Проверяет совместимость, списывает остаток со склада и обновляет расходы машины
                    </p>

                    {vehicles.length === 0 ? (
                        <p className="section-sub">Сначала добавьте хотя бы один автомобиль.</p>
                    ) : (
                        <form onSubmit={handleInstallSubmit} className="install-form">
                            <label className="field">
                                <span>1. Автомобиль</span>
                                <select
                                    value={activeVehicleId}
                                    onChange={(e) => {
                                        setOrderVehicleId(e.target.value);
                                        setOrderPartId('');
                                    }}
                                >
                                    {vehicles.map((v) => (
                                        <option key={v.id} value={v.id}>
                                            {v.make} {v.model} ({v.year}) — бюдж. ${Math.max(0, v.budget - v.spent)}
                                        </option>
                                    ))}
                                </select>
                            </label>

                            <label className="checkbox-row">
                                <input
                                    type="checkbox"
                                    checked={onlyCompatible}
                                    onChange={(e) => setOnlyCompatible(e.target.checked)}
                                />
                                <span>Показывать только совместимые и универсальные детали</span>
                            </label>

                            <label className="field">
                                <span>2. Запчасть со склада ({selectableParts.length} доступно)</span>
                                <select
                                    value={activePartId}
                                    onChange={(e) => setOrderPartId(e.target.value)}
                                >
                                    {selectableParts.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            [{p.fitmentType === 'universal' ? 'УНИ' : p.carModel}] {p.name} — ${p.price} (ост. {p.stock})
                                        </option>
                                    ))}
                                </select>
                            </label>

                            {selectedPart && selectedVehicle && (
                                <div className={`compat-box ${fitment.compatible ? 'is-ok' : 'is-bad'}`}>
                                    <strong>{fitment.compatible ? '✓ Совместимо' : '✕ Конфликт совместимости'}</strong>
                                    <span>{fitment.reason}</span>
                                </div>
                            )}

                            <div className="create-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                                <label className="field">
                                    <span>3. Кол-во</span>
                                    <input
                                        type="number"
                                        min="1"
                                        max={selectedPart?.stock || 1}
                                        value={orderQty}
                                        onChange={(e) => setOrderQty(e.target.value)}
                                        required
                                    />
                                </label>

                                <label className="field">
                                    <span>Пробег (км)</span>
                                    <input
                                        type="number"
                                        min="0"
                                        placeholder={selectedVehicle ? String(selectedVehicle.mileage) : ''}
                                        value={orderMileage}
                                        onChange={(e) => setOrderMileage(e.target.value)}
                                    />
                                </label>
                            </div>

                            {selectedPart && (
                                <div className="install-summary">
                                    <span>Сумма заказ-наряда:</span>
                                    <strong>${(selectedPart.price * Number(orderQty || 1)).toLocaleString()}</strong>
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={!selectedPart || !selectedVehicle || mutationStatus === 'loading'}
                                style={{ width: '100%' }}
                            >
                                {mutationStatus === 'loading' ? 'Обработка...' : 'Установить и списать со склада'}
                            </button>
                        </form>
                    )}
                </aside>
            </div>

            {/* Журнал заказ-нарядов с возвратом на склад */}
            <section className="card">
                <div className="profile-card-head">
                    <div>
                        <h3>Журнал заказ-нарядов ({orders.length})</h3>
                        <p className="section-sub">Все операции установки и возврата запчастей с привязкой к пробегу</p>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="fav-empty">
                        <p style={{ margin: 0 }}>
                            Операций пока нет. Оформите первую установку запчасти справа или со страницы любой детали.
                        </p>
                    </div>
                ) : (
                    <div className="dash-table-wrap">
                        <table className="dash-table">
                            <thead>
                            <tr>
                                <th>Дата</th>
                                <th>Автомобиль</th>
                                <th>Запчасть</th>
                                <th>Пробег</th>
                                <th>Сумма</th>
                                <th>Статус</th>
                                <th style={{ textAlign: 'right' }}>Действие</th>
                            </tr>
                            </thead>
                            <tbody>
                            {orders.map((ord) => (
                                <tr key={ord.id}>
                                    <td>{new Date(ord.createdAt).toLocaleDateString('ru-RU')}</td>
                                    <td><strong>{ord.vehicleName}</strong></td>
                                    <td>
                                        <Link to={`/items/${ord.partId}`} className="dash-table-link">
                                            {ord.partName}
                                        </Link>
                                        <div className="dash-table-sub">
                                            {ord.partSku} • {ord.quantity} шт. × ${ord.unitPrice}
                                        </div>
                                    </td>
                                    <td>{Number(ord.mileageAtInstall).toLocaleString()} км</td>
                                    <td><strong className="dash-price">${ord.totalCost.toLocaleString()}</strong></td>
                                    <td>
                      <span className={`order-status-pill is-${ord.status}`}>
                        {ord.status === 'installed' ? 'Установлено' : 'Возвращено'}
                      </span>
                                    </td>
                                    <td style={{ textAlign: 'right' }}>
                                        {ord.status === 'installed' ? (
                                            <button
                                                type="button"
                                                className="btn-ghost btn-sm"
                                                onClick={() => returnOrder(ord.id)}
                                                disabled={mutationStatus === 'loading'}
                                            >
                                                Вернуть на склад
                                            </button>
                                        ) : (
                                            <span className="section-sub">—</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>
        </div>
    );
}