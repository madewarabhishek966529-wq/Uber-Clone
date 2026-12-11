import { combineReducers } from '@reduxjs/toolkit';
import userReducer from './features/userSlice';
import rideReducer from './features/rideSlice';

export const rootReducer = combineReducers({
  user: userReducer,
  rides: rideReducer,
});

export default rootReducer;