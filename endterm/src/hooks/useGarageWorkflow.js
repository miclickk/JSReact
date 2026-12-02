import { useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
    fetchVehicles,
    fetchOrders,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    installPartOnVehicle,
    returnOrder,
    selectVehicles,
    selectVehiclesStatus,
    selectVehiclesError,
    selectOrders,
    selectOrdersStatus,
    selectGarageMutationStatus,
    selectGarageMutationError,
    selectGarageSummary,
} from '../store/garageSlice';
import {
    fetchDashboardStats,
    selectAllDashboardItems,
} from '../store/dashboardSlice';
import { checkCompatibility } from '../services/ordersService';

/**
 * Бизнес-логика работы с гаражом и заказ-нарядами:
 * подбор совместимых деталей, проверка бюджета, установка и возврат на склад.
 */
export function useGarageWorkflow() {
    const dispatch = useDispatch();
    const [feedback, setFeedback] = useState(null); // { type: 'success' | 'error', text: string }

    const vehicles = useSelector(selectVehicles);
    const vehiclesStatus = useSelector(selectVehiclesStatus);
    const vehiclesError = useSelector(selectVehiclesError);
    const orders = useSelector(selectOrders);
    const ordersStatus = useSelector(selectOrdersStatus);
    const mutationStatus = useSelector(selectGarageMutationStatus);
    const mutationError = useSelector(selectGarageMutationError);
    const summary = useSelector(selectGarageSummary);
    const allParts = useSelector(selectAllDashboardItems);

    useEffect(() => {
        dispatch(fetchVehicles());
        dispatch(fetchOrders());
        dispatch(fetchDashboardStats());
    }, [dispatch]);

    const showFeedback = useCallback((type, text) => {
        setFeedback({ type, text });
        setTimeout(() => {
            setFeedback((prev) => (prev?.text === text ? null : prev));
        }, 4000);
    }, []);

    const getCompatibleParts = useCallback(
        (vehicleId) => {
            const vehicle = vehicles.find((v) => String(v.id) === String(vehicleId));
            if (!vehicle) return [];
            return allParts.filter(
                (part) => part.stock > 0 && checkCompatibility(part, vehicle).compatible
            );
        },
        [vehicles, allParts]
    );

    const checkFitment = useCallback((part, vehicle) => {
        return checkCompatibility(part, vehicle);
    }, []);

    const addVehicle = useCallback(
        async (payload) => {
            try {
                const created = await dispatch(createVehicle(payload)).unwrap();
                showFeedback('success', `Автомобиль ${created.make} ${created.model} добавлен в гараж`);
                return created;
            } catch (err) {
                showFeedback('error', err || 'Ошибка добавления автомобиля');
                throw err;
            }
        },
        [dispatch, showFeedback]
    );

    const editVehicle = useCallback(
        async (id, updates) => {
            try {
                const updated = await dispatch(updateVehicle({ id, updates })).unwrap();
                showFeedback('success', `Данные ${updated.make} ${updated.model} обновлены`);
                return updated;
            } catch (err) {
                showFeedback('error', err || 'Ошибка обновления автомобиля');
                throw err;
            }
        },
        [dispatch, showFeedback]
    );

    const removeVehicle = useCallback(
        async (id) => {
            try {
                await dispatch(deleteVehicle(id)).unwrap();
                showFeedback('success', 'Автомобиль удалён из гаража');
            } catch (err) {
                showFeedback('error', err || 'Ошибка удаления автомобиля');
                throw err;
            }
        },
        [dispatch, showFeedback]
    );

    const installPart = useCallback(
        async ({ vehicleId, partId, quantity, mileage }) => {
            try {
                const res = await dispatch(
                    installPartOnVehicle({ vehicleId, partId, quantity, mileage })
                ).unwrap();
                showFeedback(
                    'success',
                    `Установлено: ${res.order.partName} (${res.order.quantity} шт.) на ${res.order.vehicleName}`
                );
                return res;
            } catch (err) {
                showFeedback('error', err || 'Не удалось оформить установку');
                throw err;
            }
        },
        [dispatch, showFeedback]
    );

    const handleReturnOrder = useCallback(
        async (orderId) => {
            try {
                const res = await dispatch(returnOrder(orderId)).unwrap();
                showFeedback(
                    'success',
                    `Возврат оформлен: ${res.order.partName} возвращена на склад, бюджет восстановлен`
                );
                return res;
            } catch (err) {
                showFeedback('error', err || 'Не удалось оформить возврат');
                throw err;
            }
        },
        [dispatch, showFeedback]
    );

    const availablePartsCount = useMemo(
        () => allParts.filter((p) => p.stock > 0).length,
        [allParts]
    );

    return {
        vehicles,
        vehiclesStatus,
        vehiclesError,
        orders,
        ordersStatus,
        mutationStatus,
        mutationError,
        summary,
        allParts,
        availablePartsCount,
        feedback,
        clearFeedback: () => setFeedback(null),
        getCompatibleParts,
        checkFitment,
        addVehicle,
        editVehicle,
        removeVehicle,
        installPart,
        returnOrder: handleReturnOrder,
    };
}