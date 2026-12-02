import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import {
    getVehicles,
    createVehicleApi,
    updateVehicleApi,
    deleteVehicleApi,
} from '../services/garageService';
import {
    getOrders,
    installPartOnVehicleApi,
    returnOrderApi,
} from '../services/ordersService';

export const fetchVehicles = createAsyncThunk(
    'garage/fetchVehicles',
    async (_, { signal, rejectWithValue }) => {
        try {
            return await getVehicles(signal);
        } catch (err) {
            if (err.name === 'AbortError') throw err;
            return rejectWithValue(err.message || 'Ошибка загрузки гаража');
        }
    },
    {
        condition: (arg, { getState }) => {
            if (arg?.force) return true;
            const { vehiclesStatus, vehicles } = getState().garage;
            if (vehiclesStatus === 'loading') return false;
            if (vehiclesStatus === 'succeeded' && vehicles.length > 0) return false;
            return true;
        },
    }
);

export const createVehicle = createAsyncThunk(
    'garage/createVehicle',
    async (payload, { rejectWithValue }) => {
        try {
            return await createVehicleApi(payload);
        } catch (err) {
            return rejectWithValue(err.message || 'Не удалось добавить автомобиль');
        }
    }
);

export const updateVehicle = createAsyncThunk(
    'garage/updateVehicle',
    async ({ id, updates }, { rejectWithValue }) => {
        try {
            return await updateVehicleApi(id, updates);
        } catch (err) {
            return rejectWithValue(err.message || 'Не удалось обновить автомобиль');
        }
    }
);

export const deleteVehicle = createAsyncThunk(
    'garage/deleteVehicle',
    async (id, { rejectWithValue }) => {
        try {
            return await deleteVehicleApi(id);
        } catch (err) {
            return rejectWithValue(err.message || 'Не удалось удалить автомобиль');
        }
    }
);

export const fetchOrders = createAsyncThunk(
    'garage/fetchOrders',
    async (_, { signal, rejectWithValue }) => {
        try {
            return await getOrders(signal);
        } catch (err) {
            if (err.name === 'AbortError') throw err;
            return rejectWithValue(err.message || 'Ошибка загрузки заказ-нарядов');
        }
    },
    {
        condition: (arg, { getState }) => {
            if (arg?.force) return true;
            const { ordersStatus } = getState().garage;
            if (ordersStatus === 'loading' || ordersStatus === 'succeeded') return false;
            return true;
        },
    }
);

export const installPartOnVehicle = createAsyncThunk(
    'garage/installPartOnVehicle',
    async (payload, { rejectWithValue }) => {
        try {
            return await installPartOnVehicleApi(payload);
        } catch (err) {
            return rejectWithValue(err.message || 'Не удалось оформить установку детали');
        }
    }
);

export const returnOrder = createAsyncThunk(
    'garage/returnOrder',
    async (orderId, { rejectWithValue }) => {
        try {
            return await returnOrderApi(orderId);
        } catch (err) {
            return rejectWithValue(err.message || 'Не удалось вернуть деталь на склад');
        }
    }
);

const initialState = {
    vehicles: [],
    vehiclesStatus: 'idle',
    vehiclesError: null,

    orders: [],
    ordersStatus: 'idle',
    ordersError: null,

    mutationStatus: 'idle',
    mutationError: null,
};

const garageSlice = createSlice({
    name: 'garage',
    initialState,
    reducers: {
        clearGarageMutationError(state) {
            state.mutationError = null;
        },
    },
    extraReducers: (builder) => {
        builder
            // --- Автомобили ---
            .addCase(fetchVehicles.pending, (state) => {
                state.vehiclesStatus = 'loading';
                state.vehiclesError = null;
            })
            .addCase(fetchVehicles.fulfilled, (state, action) => {
                state.vehiclesStatus = 'succeeded';
                state.vehicles = action.payload;
            })
            .addCase(fetchVehicles.rejected, (state, action) => {
                if (action.meta.aborted) return;
                state.vehiclesStatus = 'failed';
                state.vehiclesError = action.payload || action.error.message;
            })
            .addCase(createVehicle.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(createVehicle.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                state.vehicles.unshift(action.payload);
            })
            .addCase(createVehicle.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || action.error.message;
            })
            .addCase(updateVehicle.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(updateVehicle.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                state.vehicles = state.vehicles.map((v) =>
                    v.id === action.payload.id ? action.payload : v
                );
            })
            .addCase(updateVehicle.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || action.error.message;
            })
            .addCase(deleteVehicle.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(deleteVehicle.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                state.vehicles = state.vehicles.filter((v) => v.id !== action.payload);
            })
            .addCase(deleteVehicle.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || action.error.message;
            })

            // --- Заказ-наряды ---
            .addCase(fetchOrders.pending, (state) => {
                state.ordersStatus = 'loading';
                state.ordersError = null;
            })
            .addCase(fetchOrders.fulfilled, (state, action) => {
                state.ordersStatus = 'succeeded';
                state.orders = action.payload;
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                if (action.meta.aborted) return;
                state.ordersStatus = 'failed';
                state.ordersError = action.payload || action.error.message;
            })

            // --- Установка детали ---
            .addCase(installPartOnVehicle.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(installPartOnVehicle.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                const { order, updatedVehicle } = action.payload;
                state.orders.unshift(order);
                if (updatedVehicle) {
                    state.vehicles = state.vehicles.map((v) =>
                        v.id === updatedVehicle.id ? updatedVehicle : v
                    );
                }
            })
            .addCase(installPartOnVehicle.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || action.error.message;
            })

            // --- Возврат детали ---
            .addCase(returnOrder.pending, (state) => {
                state.mutationStatus = 'loading';
                state.mutationError = null;
            })
            .addCase(returnOrder.fulfilled, (state, action) => {
                state.mutationStatus = 'succeeded';
                const { order, updatedVehicle } = action.payload;
                state.orders = state.orders.map((o) => (o.id === order.id ? order : o));
                if (updatedVehicle) {
                    state.vehicles = state.vehicles.map((v) =>
                        v.id === updatedVehicle.id ? updatedVehicle : v
                    );
                }
            })
            .addCase(returnOrder.rejected, (state, action) => {
                state.mutationStatus = 'failed';
                state.mutationError = action.payload || action.error.message;
            });
    },
});

export const { clearGarageMutationError } = garageSlice.actions;

// Селекторы
export const selectVehicles = (state) => state.garage.vehicles;
export const selectVehiclesStatus = (state) => state.garage.vehiclesStatus;
export const selectVehiclesError = (state) => state.garage.vehiclesError;
export const selectOrders = (state) => state.garage.orders;
export const selectOrdersStatus = (state) => state.garage.ordersStatus;
export const selectGarageMutationStatus = (state) => state.garage.mutationStatus;
export const selectGarageMutationError = (state) => state.garage.mutationError;

// Мемоизированный селектор: сводка по гаражу и заказ-нарядам
export const selectGarageSummary = createSelector(
    [selectVehicles, selectOrders],
    (vehicles, orders) => {
        const totalBudget = vehicles.reduce((s, v) => s + (Number(v.budget) || 0), 0);
        const totalSpent = vehicles.reduce((s, v) => s + (Number(v.spent) || 0), 0);
        const installedOrders = orders.filter((o) => o.status === 'installed');
        const serviceCount = vehicles.filter((v) => v.status !== 'active').length;

        return {
            totalVehicles: vehicles.length,
            serviceCount,
            totalBudget,
            totalSpent,
            budgetRemaining: Math.max(0, totalBudget - totalSpent),
            installedOrdersCount: installedOrders.length,
            totalOrdersCount: orders.length,
        };
    }
);

export default garageSlice.reducer;