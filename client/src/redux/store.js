import { configureStore } from '@reduxjs/toolkit';
import eventsReducer from './eventsSlice';
import uiReducer from './uiSlice';

// The single store of the app. Each key becomes a part of the state:
// state.events.items and state.ui.message / state.ui.visible
export const store = configureStore({
  reducer: {
    events: eventsReducer,
    ui: uiReducer
  }
});
