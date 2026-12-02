import { configureStore } from '@reduxjs/toolkit';
import itemsReducer from './itemsSlice';
import garageReducer from './garageSlice';
import dashboardReducer from './dashboardSlice';
import favoritesReducer from './favoritesSlice';

export const store = configureStore({
  reducer: {
    items: itemsReducer,
    garage: garageReducer,
    dashboard: dashboardReducer,
    favorites: favoritesReducer,
  },
});