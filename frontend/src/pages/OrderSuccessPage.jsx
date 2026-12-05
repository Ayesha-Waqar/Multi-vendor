import { Link } from "react-router-dom";
import LottiePackage from "lottie-react";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import { CheckoutSteps } from "../components/checkout/checkout";
import animationData from "../assets/payment-success.json";

const Lottie = LottiePackage.default || LottiePackage;

const OrderSuccessPage = () => {
  return (
    <div>
      <Header />
      <div className="w-full bg-[#f6f6f5] min-h-[75vh] pb-14">
        <CheckoutSteps active={3} />

        <div className="max-w-xl mx-auto mt-8 px-4">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 flex flex-col items-center text-center">
            <Lottie
              animationData={animationData}
              loop={false}
              className="w-56 h-56 sm:w-64 sm:h-64"
            />

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mt-2">
              Your order is successful!
            </h1>
            <p className="text-gray-500 mt-2 text-sm sm:text-base max-w-md">
              Thank you for shopping with us. Your order has been placed and is
              currently being processed.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-7 w-full sm:w-auto">
              <Link
                to="/profile"
                className="px-6 py-2.5 rounded-md bg-[#f63b60] hover:bg-[#e02d50] text-white font-semibold transition text-center"
              >
                View Orders
              </Link>
              <Link
                to="/products"
                className="px-6 py-2.5 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50 font-semibold transition text-center"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default OrderSuccessPage;
