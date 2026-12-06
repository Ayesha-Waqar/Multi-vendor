import { configureStore } from "@reduxjs/toolkit";
import { userReducer } from "../redux/reducers/user.js";
import { sellerReducer } from "./reducers/seller.js";
import { productReducer } from "./reducers/product.js";
import { eventReducer } from "./reducers/event.js";
import { CoupenCodeReducer } from "./reducers/coupens.js";
import { cartReducer } from "./reducers/cart.js";
import { wishlistReducer } from "./reducers/wishlist.js";
import { orderReducer } from "./reducers/order.js";

const Store = configureStore({
  reducer: {
    user: userReducer,
    seller: sellerReducer,
    products: productReducer,
    events: eventReducer,
    coupencodes: CoupenCodeReducer,
    cart: cartReducer,
    wishlist: wishlistReducer,
    orders:orderReducer,
  },
});

export default Store;