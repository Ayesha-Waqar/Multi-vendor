import { createReducer } from "@reduxjs/toolkit";

const initialState = {
  isLoading: false,
  success: false,
  error: null
};


export const orderReducer = createReducer(initialState, (builder) => {
  builder

    .addCase("clearErrors", (state) => {
      state.error = null;
    })
    //get order of a user 
    .addCase("GetUserOrderRequest", (state) => {
      state.isLoading = true;
      state.success = false;
      state.error = null;
    })
    .addCase("GetUserOrderSuccess", (state, action) => {
      state.isLoading = false;
      state.orders = action.payload;
      state.success = true;
    })
    .addCase("GetUserOrderFail", (state, action) => {
      state.isLoading = false;
      state.error = action.payload;
      state.success = false;
    })

    .addCase("GetUserOrderReset", (state) => {
      state.success = false;
    })

    //get all orders of shop 
    .addCase("getAllShopOrders", (state) => {
      state.isLoading = true;
    })
    .addCase("getAllShopOrdersSuccess", (state, action) => {
      state.isLoading = false;
      // state.success = true;
      state.orders = action.payload
    })

    .addCase("getAllShopOrdersFail", (state, action) => {
      state.isLoading = false;
      state.error = action.payload
    })
})