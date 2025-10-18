// src/app/store.js
import { configureStore } from "@reduxjs/toolkit";
import formReducer from "../features/formSlice";
import { apiSlice } from "../features/apiSlice";

export const store = configureStore({
  reducer: {
    form: formReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(apiSlice.middleware),
});
