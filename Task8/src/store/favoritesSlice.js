import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { getProfileUserApi } from '../services/service';
import { deleteItem, selectItems } from './itemsSlice';
import { selectAllDashboardItems } from './dashboardSlice';

const FAVORITES_KEY = 'startuphub_favorites_v1';

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFavorites(ids) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  } catch {
  }
}

export const fetchProfileUser = createAsyncThunk(
  'favorites/fetchProfileUser',
  async (_, { signal, rejectWithValue }) => {
    try {
      return await getProfileUserApi(signal);
    } catch (err) {
      if (err.name === 'AbortError') throw err;
      return rejectWithValue(err.message || 'Сбой подключения');
    }
  },
  {
    condition: (arg, { getState }) => {
      if (arg?.force) return true;
      const { profileStatus, profileUser } = getState().favorites;
      if (profileStatus === 'loading') return false;
      if (profileStatus === 'succeeded' && profileUser) return false;
      return true;
    },
  }
);

const initialState = {
  favoriteIds: loadFavorites(),
  profileUser: null,
  profileStatus: 'idle',
  profileError: null,
};

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState,
  reducers: {
    toggleFavorite(state, action) {
      const id = Number(action.payload);
      if (state.favoriteIds.includes(id)) {
        state.favoriteIds = state.favoriteIds.filter((favId) => favId !== id);
      } else {
        state.favoriteIds.push(id);
      }
      saveFavorites(state.favoriteIds);
    },
    clearFavorites(state) {
      state.favoriteIds = [];
      saveFavorites([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfileUser.pending, (state) => {
        state.profileStatus = 'loading';
        state.profileError = null;
      })
      .addCase(fetchProfileUser.fulfilled, (state, action) => {
        state.profileStatus = 'succeeded';
        state.profileUser = action.payload;
      })
      .addCase(fetchProfileUser.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.profileStatus = 'failed';
        state.profileError = action.payload || action.error.message || 'Сбой подключения';
      })
      .addCase(deleteItem.fulfilled, (state, action) => {
        state.favoriteIds = state.favoriteIds.filter((id) => id !== action.payload);
        saveFavorites(state.favoriteIds);
      });
  },
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;

export const selectFavoriteIds = (state) => state.favorites.favoriteIds;
export const selectProfileUser = (state) => state.favorites.profileUser;
export const selectProfileStatus = (state) => state.favorites.profileStatus;
export const selectProfileError = (state) => state.favorites.profileError;

export const selectFavoriteItems = createSelector(
  [selectFavoriteIds, selectAllDashboardItems, selectItems],
  (favoriteIds, allItems, pageItems) => {
    const source = allItems.length > 0 ? allItems : pageItems;
    return source.filter((item) => favoriteIds.includes(item.id));
  }
);

export default favoritesSlice.reducer;