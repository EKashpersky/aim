import { createSlice, type PayloadAction } from '@reduxjs/toolkit';


type SessionsState = {
  count: number;
};

const initialState: SessionsState = {
  count: 0,
};

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState,
  reducers: {
    setSessionCount(state, action: PayloadAction<number>) {
      state.count = action.payload;
    },
  },
});

export const { setSessionCount } = sessionsSlice.actions;
export default sessionsSlice.reducer;
