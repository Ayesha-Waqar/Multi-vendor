import React from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { toast } from 'react-hot-toast'
import "react-toastify/dist/ReactToastify.css";
import {
  Login,
  SignUp,
  Home,
  ProductDetails,
  Products,
  BestSelling,
  Faq,
  Profile,
  OrderDetailsPage,
  TrackOrderPage,
  UserInbox,
  ShopCreatePage,
  UserActivation,
  SellerActivation,
  ShopLoginPage
} from './routes/Routes'
import CheckOut from "./pages/CheckOut.jsx"
import PaymentPage from "./pages/PaymentPage.jsx";
import OrderSuccessPage from "./pages/OrderSuccessPage"
import ForgotPasswordPage from "./pages/ForgotPasswordPage"
import ResetPasswordPage from "./pages/ResetPasswordPage"
import { Toaster } from "react-hot-toast";
import { useEffect } from "react";
import "./app.css"
import { server } from './server';
import Store from './redux/store'
import { loadUser, loadSeller } from './redux/actions/user'
// import {loadSeller} from "./redux/actions/user.js"
import ScrollToTop from './components/ScrollToTop'
import Events from './components/Events/Events'
import { useSelector } from 'react-redux'
import ProtectedRoute from './protectedRoutes/ProtectedRoute'
import { ShopHomePage, ShopDashboardPage , ShopCreateProduct , AllShopProducts  , CreateShopEvent , AllShopEvents , CreateShopCoupens, AllShopOrders , ShopRefunds, ShopSettingsPage, ShopWithdrawMoneyPage, ShopInboxPage} from "./routes/ShopRoutes.js"
import SellerProtectedRoute from './protectedRoutes/SellerProtectedRoute.jsx';


const App = () => {
  const navigate = useNavigate()
  const { loading, isAuthenticated } = useSelector((state) => state.user)
  const { isLoading, isSeller, seller } = useSelector((state) => state.seller)


  useEffect(() => {
    // console.log("App mounted");
    Store.dispatch(loadUser());
    Store.dispatch(loadSeller())
  }, []);
  // console.log(isSeller , seller)

  return (
    <>
      <Toaster />
      <ScrollToTop />
      <Routes>
        <Route path="/Login" element={<Login />} />
        <Route path="/sign-up" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/shop-forgot-password" element={<ForgotPasswordPage isSeller />} />
        <Route path="/shop-reset-password/:token" element={<ResetPasswordPage isSeller />} />
        <Route path="/user-activation/:token" element={<UserActivation />} />
        <Route path="/" element={<Home />} />
        <Route path="/products" element={<Products />} />
        <Route path="/best-selling" element={<BestSelling />} />
        <Route path="/product/:slug" element={<ProductDetails />} />
        <Route path="/events" element={<Events showAll />} />
        <Route path="/faq" element={<Faq />} />

        {/* Protected Routes*/}
        <Route path="/profile"
          element={
            <ProtectedRoute
              isAuthenticated={isAuthenticated} >
              <Profile />
            </ProtectedRoute>} />

        <Route path="/checkout"
          element={
            <ProtectedRoute
              isAuthenticated={isAuthenticated} >
              <CheckOut />
            </ProtectedRoute>} />

        <Route
          path="/payment"
          element={
            <ProtectedRoute
              isAuthenticated={isAuthenticated}>
              <PaymentPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/inbox"
          element={
            <ProtectedRoute
              isAuthenticated={isAuthenticated}>
              <UserInbox />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/order/:id"
          element={
            <ProtectedRoute
              isAuthenticated={isAuthenticated}>
              <OrderDetailsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/user/track/order/:id"
          element={
            <ProtectedRoute
              isAuthenticated={isAuthenticated}>
              <TrackOrderPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/order/success"
          element={
            <ProtectedRoute
              isAuthenticated={isAuthenticated}>
              <OrderSuccessPage />
            </ProtectedRoute>
          }
        />

        {/* Shop Routes  */}
        <Route path="/create-shop" element={<ShopCreatePage />} />
        <Route path="/shop-login" element={<ShopLoginPage />} />
        <Route path="/shop-activation/:token" element={< SellerActivation />} />
        {/* <Route path="/shop/:id" element={
          <SellerProtectedRoute>
            <ShopHomePage />
          </SellerProtectedRoute>
        } /> */}
        {/* <Route path="/shop" element={<SellerProtectedRoute> <ShopHomePage /></SellerProtectedRoute>} /> */}

        <Route path="/shop/:id" element={<ShopHomePage />} />
        <Route
          path="/dashboard"
          element={
            <SellerProtectedRoute>
              <ShopDashboardPage />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-orders"
          element={
            <SellerProtectedRoute>
              <AllShopOrders />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-createProduct"
          element={
            <SellerProtectedRoute>
              <ShopCreateProduct />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-products"
          element={
            <SellerProtectedRoute>
              <AllShopProducts />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-refund"
          element={
            <SellerProtectedRoute>
              <ShopRefunds />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-createEvent"
          element={
            <SellerProtectedRoute>
              <CreateShopEvent />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-events"
          element={
            <SellerProtectedRoute>
              <AllShopEvents />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-coupons"
          element={
            <SellerProtectedRoute>
              <CreateShopCoupens />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-refunds"
          element={
            <SellerProtectedRoute>
              <ShopRefunds />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-settings"
          element={
            <SellerProtectedRoute>
              <ShopSettingsPage />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-withdrawMoney"
          element={
            <SellerProtectedRoute>
              <ShopWithdrawMoneyPage />
            </SellerProtectedRoute>
          }
        />
        <Route
          path="/dashboard-messages"
          element={
            <SellerProtectedRoute>
              <ShopInboxPage />
            </SellerProtectedRoute>
          }
        />


      </Routes>
    </>)

}

export default App
