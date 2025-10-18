// src/features/apiSlice.js
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiSlice = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: "http://localhost:5000/api", // backend base
    prepareHeaders: (headers) => {
      const token = localStorage.getItem("token");
      if (token) headers.set("authorization", `Bearer ${token}`);
      return headers;
    },
  }),
  tagTypes: ["Entries", "Auth"],
  endpoints: (builder) => ({
    getEntries: builder.query({
      query: () => "/form",
      providesTags: ["Entries"],
    }),
    addEntry: builder.mutation({
      query: (entry) => ({ url: "/form", method: "POST", body: entry }),
      invalidatesTags: ["Entries"],
    }),
    updateEntry: builder.mutation({
      query: ({ id, ...rest }) => ({
        url: `/form/${id}`,
        method: "PUT",
        body: rest,
      }),
      invalidatesTags: ["Entries"],
    }),
    deleteEntry: builder.mutation({
      query: (id) => ({ url: `/form/${id}`, method: "DELETE" }),
      invalidatesTags: ["Entries"],
    }),

    // auth (optional for later)
    login: builder.mutation({
      query: (credentials) => ({
        url: "/auth/login",
        method: "POST",
        body: credentials,
      }),
      invalidatesTags: ["Auth"],
    }),
    register: builder.mutation({
      query: (data) => ({ url: "/auth/register", method: "POST", body: data }),
      invalidatesTags: ["Auth"],
    }),
  }),
});

export const {
  useGetEntriesQuery,
  useAddEntryMutation,
  useUpdateEntryMutation,
  useDeleteEntryMutation,
  useLoginMutation,
  useRegisterMutation,
} = apiSlice;
