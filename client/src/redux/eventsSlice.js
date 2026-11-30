import { createSlice } from '@reduxjs/toolkit';

const initialState = { items: [] };

// One slice = one piece of the global state + the reducers that change it.
export const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    // Replace the whole list with the array sent by the server.
    setEvents: (state, action) => {
      state.items = action.payload;
    },
    addEvent: (state, action) => {
      state.items.push(action.payload); // Immer turns this "mutation" into a new state
    },
    // Replace one event with the updated copy returned by the server.
    updateEvent: (state, action) => {
      const index = state.items.findIndex((e) => e._id === action.payload._id);
      if (index !== -1) {
        state.items[index] = action.payload;
      }
    },
    // action.payload is the id of the deleted event.
    removeEvent: (state, action) => {
      state.items = state.items.filter((e) => e._id !== action.payload);
    }
  }
});

// createSlice generates one action creator per reducer.
export const { setEvents, addEvent, updateEvent, removeEvent } = eventsSlice.actions;
export default eventsSlice.reducer;
