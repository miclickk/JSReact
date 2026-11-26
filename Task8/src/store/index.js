import { configureStore } from '@reduxjs/toolkit';
import itemsReducer from './itemsSlice';
import dashboardReducer from './dashboardSlice';
import favoritesReducer from './favoritesSlice';

export const store = configureStore({
  reducer: {
    items: itemsReducer,
    dashboard: dashboardReducer,
    favorites: favoritesReducer,
  },
});