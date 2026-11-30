import { createSlice } from '@reduxjs/toolkit';

// id counts every toast shown. The toast timer depends on it, so two identical
// messages in a row still restart the 3-second timer.
const initialState = { message: '', visible: false, id: 0 };

// UI state shared by the whole app: the notification toast.
export const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: (state, action) => {
      state.id += 1;
      state.message = action.payload;
      state.visible = true;
    },
    hideToast: (state) => {
      state.message = '';
      state.visible = false;
    }
  }
});

export const { showToast, hideToast } = uiSlice.actions;
export default uiSlice.reducer;
