import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import {
  getItems,
  getItemById,
  createItemApi,
  updateItemApi,
  deleteItemApi,
} from '../services/service';

export const fetchItems = createAsyncThunk(
  'items/fetchItems',
  async (params, { signal, rejectWithValue }) => {
    try {
      return await getItems(params, signal);
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      return rejectWithValue(err.message || 'Ошибка загрузки каталога');
    }
  }
);

export const fetchItemById = createAsyncThunk(
  'items/fetchItemById',
  async (id, { signal, rejectWithValue }) => {
    try {
      return await getItemById(id, signal);
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      return rejectWithValue(err.message || 'Ошибка загрузки товара');
    }
  }
);

export const createItem = createAsyncThunk(
  'items/createItem',
  async (payload, { rejectWithValue }) => {
    try {
      return await createItemApi(payload);
    } catch (err) {
      return rejectWithValue(err.message || 'Не удалось создать товар');
    }
  }
);

export const updateItem = createAsyncThunk(
  'items/updateItem',
  async ({ id, updates }, { rejectWithValue }) => {
    try {
      return await updateItemApi(id, updates);
    } catch (err) {
      return rejectWithValue(err.message || 'Не удалось обновить товар');
    }
  }
);

export const deleteItem = createAsyncThunk(
  'items/deleteItem',
  async (id, { rejectWithValue }) => {
    try {
      return await deleteItemApi(id);
    } catch (err) {
      return rejectWithValue(err.message || 'Не удалось удалить товар');
    }
  }
);

const initialState = {
  items: [],
  total: 0,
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
    builder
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
        state.currentListRequestId = null;
      })
      .addCase(fetchItems.rejected, (state, action) => {
        if (action.meta.aborted || state.currentListRequestId !== action.meta.requestId) return;
        state.listStatus = 'failed';
        state.listError = action.payload || action.error.message || 'Ошибка загрузки каталога';
        state.currentListRequestId = null;
      })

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
        state.detailsError = action.payload || action.error.message || 'Товар не найден';
        state.currentDetailsRequestId = null;
      })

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

      // --- Обновление ---
      .addCase(updateItem.pending, (state) => {
        state.mutationStatus = 'loading';
        state.mutationError = null;
      })
      .addCase(updateItem.fulfilled, (state, action) => {
        state.mutationStatus = 'succeeded';
        state.selectedItem = action.payload;
        state.items = state.items.map((item) =>
          item.id === action.payload.id ? action.payload : item
        );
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
      });
  },
});

export const { clearSelectedItem, clearMutationError } = itemsSlice.actions;

export const selectItems = (state) => state.items.items;
export const selectItemsTotal = (state) => state.items.total;
export const selectItemsStatus = (state) => state.items.listStatus;
export const selectItemsError = (state) => state.items.listError;
export const selectSelectedItem = (state) => state.items.selectedItem;
export const selectDetailsStatus = (state) => state.items.detailsStatus;
export const selectDetailsError = (state) => state.items.detailsError;
export const selectMutationStatus = (state) => state.items.mutationStatus;
export const selectMutationError = (state) => state.items.mutationError;

export const selectItemsPagination = createSelector(
  [selectItemsTotal, (_, page) => page],
  (total, page) => {
    const perPage = 10;
    const totalPages = Math.max(1, Math.ceil(total / perPage));
    return {
      total,
      totalPages,
      hasPrev: page > 1,
      hasNext: page < totalPages,
    };
  }
);

export default itemsSlice.reducer;