import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import {
  getParts,
  getPartById,
  createPartApi,
  updatePartApi,
  deletePartApi,
} from '../services/partsService';
import { installPartOnVehicle, returnOrder } from './garageSlice';

export const fetchItems = createAsyncThunk(
    'items/fetchItems',
    async (params, { signal, rejectWithValue }) => {
      try {
        return await getParts(params, signal);
      } catch (err) {
        if (err.name === 'AbortError') throw err;
        return rejectWithValue(err.message || 'Ошибка загрузки каталога запчастей');
      }
    }
);

export const fetchItemById = createAsyncThunk(
    'items/fetchItemById',
    async (id, { signal, rejectWithValue }) => {
      try {
        return await getPartById(id, signal);
      } catch (err) {
        if (err.name === 'AbortError') throw err;
        return rejectWithValue(err.message || 'Ошибка загрузки запчасти');
      }
    }
);

export const createItem = createAsyncThunk(
    'items/createItem',
    async (payload, { rejectWithValue }) => {
      try {
        return await createPartApi(payload);
      } catch (err) {
        return rejectWithValue(err.message || 'Не удалось добавить запчасть');
      }
    }
);

export const updateItem = createAsyncThunk(
    'items/updateItem',
    async ({ id, updates }, { rejectWithValue }) => {
      try {
        return await updatePartApi(id, updates);
      } catch (err) {
        return rejectWithValue(err.message || 'Не удалось обновить запчасть');
      }
    }
);

export const deleteItem = createAsyncThunk(
    'items/deleteItem',
    async (id, { rejectWithValue }) => {
      try {
        return await deletePartApi(id);
      } catch (err) {
        return rejectWithValue(err.message || 'Не удалось удалить запчасть');
      }
    }
);

const initialState = {
  items: [],
  total: 0,
  pageSize: 12,
  listStatus: 'idle',
  listError: null,
  currentListRequestId: null,

  selectedItem: null,
  detailsStatus: 'idle',
  detailsError: null,
  currentDetailsRequestId: null,

  mutationStatus: 'idle',
  mutationError: null,
};

const itemsSlice = createSlice({
  name: 'items',
  initialState,
  reducers: {
    clearSelectedItem(state) {
      state.selectedItem = null;
      state.detailsStatus = 'idle';
      state.detailsError = null;
    },
    clearMutationError(state) {
      state.mutationError = null;
    },
  },
  extraReducers: (builder) => {
    const syncUpdatedPart = (state, updatedPart) => {
      if (!updatedPart) return;
      state.items = state.items.map((item) =>
          item.id === updatedPart.id ? updatedPart : item
      );
      if (state.selectedItem?.id === updatedPart.id) {
        state.selectedItem = updatedPart;
      }
    };

    builder
        // --- Список ---
        .addCase(fetchItems.pending, (state, action) => {
          state.listStatus = 'loading';
          state.listError = null;
          state.currentListRequestId = action.meta.requestId;
        })
        .addCase(fetchItems.fulfilled, (state, action) => {
          if (state.currentListRequestId !== action.meta.requestId) return;
          state.listStatus = 'succeeded';
          state.items = action.payload.data;
          state.total = action.payload.total;
          state.pageSize = action.payload.pageSize || 12;
          state.currentListRequestId = null;
        })
        .addCase(fetchItems.rejected, (state, action) => {
          if (action.meta.aborted || state.currentListRequestId !== action.meta.requestId) return;
          state.listStatus = 'failed';
          state.listError = action.payload || action.error.message || 'Ошибка загрузки каталога';
          state.currentListRequestId = null;
        })

        // --- Детали ---
        .addCase(fetchItemById.pending, (state, action) => {
          state.detailsStatus = 'loading';
          state.detailsError = null;
          state.currentDetailsRequestId = action.meta.requestId;
        })
        .addCase(fetchItemById.fulfilled, (state, action) => {
          if (state.currentDetailsRequestId !== action.meta.requestId) return;
          state.detailsStatus = 'succeeded';
          state.selectedItem = action.payload;
          state.currentDetailsRequestId = null;
        })
        .addCase(fetchItemById.rejected, (state, action) => {
          if (action.meta.aborted || state.currentDetailsRequestId !== action.meta.requestId) return;
          state.detailsStatus = 'failed';
          state.detailsError = action.payload || action.error.message || 'Запчасть не найдена';
          state.currentDetailsRequestId = null;
        })

        // --- CRUD ---
        .addCase(createItem.pending, (state) => {
          state.mutationStatus = 'loading';
          state.mutationError = null;
        })
        .addCase(createItem.fulfilled, (state) => {
          state.mutationStatus = 'succeeded';
        })
        .addCase(createItem.rejected, (state, action) => {
          state.mutationStatus = 'failed';
          state.mutationError = action.payload || action.error.message;
        })

        .addCase(updateItem.pending, (state) => {
          state.mutationStatus = 'loading';
          state.mutationError = null;
        })
        .addCase(updateItem.fulfilled, (state, action) => {
          state.mutationStatus = 'succeeded';
          syncUpdatedPart(state, action.payload);
        })
        .addCase(updateItem.rejected, (state, action) => {
          state.mutationStatus = 'failed';
          state.mutationError = action.payload || action.error.message;
        })

        .addCase(deleteItem.pending, (state) => {
          state.mutationStatus = 'loading';
          state.mutationError = null;
        })
        .addCase(deleteItem.fulfilled, (state, action) => {
          state.mutationStatus = 'succeeded';
          state.items = state.items.filter((item) => item.id !== action.payload);
          if (state.selectedItem?.id === action.payload) {
            state.selectedItem = null;
          }
        })
        .addCase(deleteItem.rejected, (state, action) => {
          state.mutationStatus = 'failed';
          state.mutationError = action.payload || action.error.message;
        })

        // --- Реакция на бизнес-операции из garageSlice ---
        .addCase(installPartOnVehicle.fulfilled, (state, action) => {
          syncUpdatedPart(state, action.payload.updatedPart);
        })
        .addCase(returnOrder.fulfilled, (state, action) => {
          syncUpdatedPart(state, action.payload.updatedPart);
        });
  },
});

export const { clearSelectedItem, clearMutationError } = itemsSlice.actions;

export const selectItems = (state) => state.items.items;
export const selectItemsTotal = (state) => state.items.total;
export const selectItemsPageSize = (state) => state.items.pageSize;
export const selectItemsStatus = (state) => state.items.listStatus;
export const selectItemsError = (state) => state.items.listError;
export const selectSelectedItem = (state) => state.items.selectedItem;
export const selectDetailsStatus = (state) => state.items.detailsStatus;
export const selectDetailsError = (state) => state.items.detailsError;
export const selectMutationStatus = (state) => state.items.mutationStatus;
export const selectMutationError = (state) => state.items.mutationError;

// Мемоизированный селектор пагинации с поддержкой настраиваемого pageSize
export const selectItemsPagination = createSelector(
    [selectItemsTotal, (_, page) => page, (_, __, pageSize) => pageSize || 12],
    (total, page, pageSize) => {
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      return {
        total,
        pageSize,
        totalPages,
        hasPrev: page > 1,
        hasNext: page < totalPages,
      };
    }
);

export default itemsSlice.reducer;