import { createReducer } from "@reduxjs/toolkit";

const initialState = {
  isAuthenticated: false,
  loading: true,
  user: null,
  error: null,
};

export const userReducer = createReducer(initialState, (builder) => {
  builder
    //load user
    .addCase("LoadUserRequest", (state) => {
      state.loading = true;
    })
    .addCase("LoadUserSuccess", (state, action) => {
      state.isAuthenticated = true;
      state.loading = false;
      state.user = action.payload;
      state.error = null;
    })
    .addCase("LoadUserFail", (state, action) => {
      state.loading = false;
      state.isAuthenticated = false;
      state.error = action.payload;
    })

    .addCase("clearErrors", (state) => {
      state.error = null;
    })

    //update user
    .addCase("UpdateUserRequest", (state) => {
      state.loading = true;
    })
    .addCase("UpdateUserSuccess", (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    })
    .addCase("UpdateUserFail", (state, action) => {
      state.loading = false;
      state.error = action.payload;
    })

    //update user address
    .addCase("UpdateUserAddressRequest", (state) => {
      state.addressloading = true;
    })
    .addCase("UpdateUserAddressSuccess", (state, action) => {
      state.addressloading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    })
    .addCase("UpdateUserAddressFail", (state, action) => {
      state.addressloading = false;
      state.error = action.payload;
    })

    //delete user address
    .addCase("DeleteUserAddressRequest", (state) => {
      state.deleteaddressloading = true;
    })
    .addCase("DeleteUserAddressSuccess", (state, action) => {
      state.deleteaddressloading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    })
    .addCase("DeleteUserAddressFail", (state, action) => {
      state.deleteaddressloading = false;
      state.error = action.payload;
    })

    
});

export default userReducer;