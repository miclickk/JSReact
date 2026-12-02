import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { getAllPartsForStats } from '../services/partsService';
import { PART_CATEGORIES } from '../services/partsSeed';
import { createItem, updateItem, deleteItem } from './itemsSlice';
import { installPartOnVehicle, returnOrder } from './garageSlice';

export const fetchDashboardStats = createAsyncThunk(
    'dashboard/fetchStats',
    async (_, { signal, rejectWithValue }) => {
        try {
            return await getAllPartsForStats(signal);
        } catch (err) {
            if (err.name === 'AbortError') throw err;
            return rejectWithValue(err.message || 'Ошибка загрузки данных дашборда');
        }
    },
    {
        condition: (arg, { getState }) => {
            if (arg?.force) return true;
            const { status, allItems } = getState().dashboard;
            if (status === 'loading') return false;
            if (status === 'succeeded' && allItems.length > 0) return false;
            return true;
        },
    }
);

const initialState = {
    allItems: [],
    selectedCategory: '',
    selectedFitment: '', // '' | 'universal' | 'specific'
    status: 'idle',
    error: null,
    currentRequestId: null,
};

const dashboardSlice = createSlice({
    name: 'dashboard',
    initialState,
    reducers: {
        setDashboardCategory(state, action) {
            state.selectedCategory = action.payload;
        },
        setDashboardFitment(state, action) {
            state.selectedFitment = action.payload;
        },
    },
    extraReducers: (builder) => {
        const syncPart = (state, updatedPart) => {
            if (!updatedPart) return;
            state.allItems = state.allItems.map((item) =>
                item.id === updatedPart.id ? updatedPart : item
            );
        };

        builder
            .addCase(fetchDashboardStats.pending, (state, action) => {
                state.status = 'loading';
                state.error = null;
                state.currentRequestId = action.meta.requestId;
            })
            .addCase(fetchDashboardStats.fulfilled, (state, action) => {
                if (state.currentRequestId !== action.meta.requestId) return;
                state.status = 'succeeded';
                state.allItems = action.payload;
                state.currentRequestId = null;
            })
            .addCase(fetchDashboardStats.rejected, (state, action) => {
                if (action.meta.aborted || state.currentRequestId !== action.meta.requestId) return;
                state.status = 'failed';
                state.error = action.payload || action.error.message || 'Ошибка загрузки дашборда';
                state.currentRequestId = null;
            })
            .addCase(createItem.fulfilled, (state, action) => {
                if (state.allItems.length > 0) {
                    state.allItems.unshift(action.payload);
                }
            })
            .addCase(updateItem.fulfilled, (state, action) => {
                syncPart(state, action.payload);
            })
            .addCase(deleteItem.fulfilled, (state, action) => {
                state.allItems = state.allItems.filter((item) => item.id !== action.payload);
            })
            .addCase(installPartOnVehicle.fulfilled, (state, action) => {
                syncPart(state, action.payload.updatedPart);
            })
            .addCase(returnOrder.fulfilled, (state, action) => {
                syncPart(state, action.payload.updatedPart);
            });
    },
});

export const { setDashboardCategory, setDashboardFitment } = dashboardSlice.actions;

export const selectAllDashboardItems = (state) => state.dashboard.allItems;
export const selectDashboardCategory = (state) => state.dashboard.selectedCategory;
export const selectDashboardFitment = (state) => state.dashboard.selectedFitment;
export const selectDashboardStatus = (state) => state.dashboard.status;
export const selectDashboardError = (state) => state.dashboard.error;

export const selectFilteredDashboardItems = createSelector(
    [selectAllDashboardItems, selectDashboardCategory, selectDashboardFitment],
    (allItems, category, fitment) =>
        allItems.filter((item) => {
            if (category && item.category !== category) return false;
            if (fitment && item.fitmentType !== fitment) return false;
            return true;
        })
);

export const selectDashboardMetrics = createSelector(
    [selectAllDashboardItems, selectFilteredDashboardItems],
    (allItems, filteredData) => {
        const totalItems = filteredData.length;
        const avgPrice = totalItems
            ? (filteredData.reduce((acc, i) => acc + i.price, 0) / totalItems).toFixed(2)
            : '0.00';
        const outOfStock = filteredData.filter((i) => i.status === 'out_of_stock').length;
        const topRated = filteredData.filter((i) => i.rating >= 4.5).length;

        const universalCount = allItems.filter((i) => i.fitmentType === 'universal').length;
        const specificCount = allItems.filter((i) => i.fitmentType === 'specific').length;
        const oemCount = allItems.filter((i) => i.partType === 'oem').length;
        const aftermarketCount = allItems.filter((i) => i.partType === 'aftermarket').length;

        const categoryBreakdown = PART_CATEGORIES.map((cat) => {
            const list = allItems.filter((i) => i.category === cat.id);
            const avg = list.length
                ? Math.round(list.reduce((s, i) => s + i.price, 0) / list.length)
                : 0;
            return {
                id: cat.id,
                label: cat.label,
                count: list.length,
                avgPrice: avg,
            };
        });

        return {
            totalItems,
            avgPrice,
            outOfStock,
            topRated,
            universalCount,
            specificCount,
            oemCount,
            aftermarketCount,
            categoryBreakdown,
        };
    }
);

export default dashboardSlice.reducer;