import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import { getProfileUserApi } from '../services/apiUtils';
import { loadFavoritesForUser } from '../services/userPreferencesService';
import { deleteItem, selectItems } from './itemsSlice';
import { selectAllDashboardItems } from './dashboardSlice';

export const loadUserFavorites = createAsyncThunk(
    'favorites/loadUserFavorites',
    async (uid) => {
      const ids = await loadFavoritesForUser(uid || null);
      return { uid: uid || null, ids };
    }
);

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
  activeUid: null,
  hydrated: false,
  dirtyCount: 0,
  favoriteIds: [],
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
      state.dirtyCount += 1;
    },
    clearFavorites(state) {
      state.favoriteIds = [];
      state.dirtyCount += 1;
    },
  },
  extraReducers: (builder) => {
    builder
        .addCase(loadUserFavorites.pending, (state) => {
          state.hydrated = false;
        })
        .addCase(loadUserFavorites.fulfilled, (state, action) => {
          state.activeUid = action.payload.uid;
          state.favoriteIds = action.payload.ids;
          state.hydrated = true;
          state.dirtyCount = 0;
        })
        .addCase(loadUserFavorites.rejected, (state) => {
          state.hydrated = true;
        })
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
          if (state.favoriteIds.includes(action.payload)) {
            state.favoriteIds = state.favoriteIds.filter((id) => id !== action.payload);
            state.dirtyCount += 1;
          }
        });
  },
});

export const { toggleFavorite, clearFavorites } = favoritesSlice.actions;

export const selectFavoriteIds = (state) => state.favorites.favoriteIds;
export const selectFavoritesMeta = (state) => ({
  activeUid: state.favorites.activeUid,
  hydrated: state.favorites.hydrated,
  dirtyCount: state.favorites.dirtyCount,
});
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