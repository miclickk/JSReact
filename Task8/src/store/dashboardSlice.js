import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { getAllItemsForStats } from '../services/service';
import { createItem, updateItem, deleteItem } from './itemsSlice';

export const fetchDashboardStats = createAsyncThunk(
  'dashboard/fetchStats',
  async (_, { signal, rejectWithValue }) => {
    try {
      return await getAllItemsForStats(signal);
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
  },
  extraReducers: (builder) => {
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
        state.allItems = state.allItems.map((item) =>
          item.id === action.payload.id ? action.payload : item
        );
      })
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.allItems = state.allItems.filter((item) => item.id !== action.payload);
      });
  },
});

export const { setDashboardCategory } = dashboardSlice.actions;

export const selectAllDashboardItems = (state) => state.dashboard.allItems;
export const selectDashboardCategory = (state) => state.dashboard.selectedCategory;
export const selectDashboardStatus = (state) => state.dashboard.status;
export const selectDashboardError = (state) => state.dashboard.error;

export const selectFilteredDashboardItems = createSelector(
  [selectAllDashboardItems, selectDashboardCategory],
  (allItems, category) =>
    category ? allItems.filter((item) => item.category === category) : allItems
);

// Мемоизированный селектор #3: все KPI-метрики
export const selectDashboardMetrics = createSelector(
  [selectAllDashboardItems, selectFilteredDashboardItems],
  (allItems, filteredData) => {
    const totalItems = filteredData.length;
    const avgPrice = totalItems
      ? (filteredData.reduce((acc, i) => acc + i.price, 0) / totalItems).toFixed(2)
      : '0.00';
    const outOfStock = filteredData.filter((i) => i.status === 'out_of_stock').length;
    const topRated = filteredData.filter((i) => i.rating > 4).length;

    const electronicsCount = allItems.filter((i) => i.category === 'electronics').length;
    const furnitureCount = allItems.filter((i) => i.category === 'furniture').length;

    return {
      totalItems,
      avgPrice,
      outOfStock,
      topRated,
      electronicsCount,
      furnitureCount,
    };
  }
);

export default dashboardSlice.reducer;