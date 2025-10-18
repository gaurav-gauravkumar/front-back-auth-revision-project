// src/features/formSlice.js
import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
  name: "",
  country: "India",
  gender: "",
  hobbies: [],
  errors: {},
  entries: [],
};

const formSlice = createSlice({
  name: "form",
  initialState,
  reducers: {
    setName: (state, action) => {
      state.name = action.payload;
      if (!action.payload.trim()) {
        state.errors.name = "Name is required!";
      } else {
        delete state.errors.name;
      }
    },
    setCountry: (state, action) => {
      state.country = action.payload;
    },
    setGender: (state, action) => {
      state.gender = action.payload;
      if (!action.payload) {
        state.errors.gender = "Please select gender!";
      } else {
        delete state.errors.gender;
      }
    },
    toggleHobby: (state, action) => {
      if (state.hobbies.includes(action.payload)) {
        state.hobbies = state.hobbies.filter((h) => h !== action.payload);
      } else {
        state.hobbies.push(action.payload);
      }
    },
    resetForm: (state) => {
      state.name = "";
      state.country = "India";
      state.gender = "";
      state.hobbies = [];
      state.errors = {};
    },
    addEntry: (state, action) => {
      // allow payload override (if server returns data)
      const payload = action.payload ?? {
        id: nanoid(),
        name: state.name,
        country: state.country,
        gender: state.gender,
        hobbies: [...state.hobbies],
      };
      state.entries.push(payload);
    },
    deleteEntry: (state, action) => {
      state.entries = state.entries.filter((e) => e.id !== action.payload);
    },
    editEntry: (state, action) => {
      const entry = state.entries.find((e) => e.id === action.payload);
      if (entry) {
        state.name = entry.name;
        state.country = entry.country;
        state.gender = entry.gender;
        state.hobbies = [...entry.hobbies];
      }
    },
    setEntries: (state, action) => {
      state.entries = action.payload;
    },
  },
});

export const {
  setName,
  setCountry,
  setGender,
  toggleHobby,
  resetForm,
  addEntry,
  deleteEntry,
  editEntry,
  setEntries,
} = formSlice.actions;

export default formSlice.reducer;
