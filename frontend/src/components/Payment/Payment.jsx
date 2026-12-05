import { useState, useMemo } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import axios from "axios";
import {
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { server } from "../../server";
import { clearCart } from "../../redux/actions/cart";
import { CheckoutSteps } from "../checkout/checkout";

const loadLatestOrder = () => {
  try {
    const parsed = JSON.parse(localStorage.getItem("latestOrder") || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? parsed
      : {};
  } catch {
    return {};
  }
};

const getItemPrice = (item) => {
  if (!item) return 0;
  const raw =
    item.discountPrice ??
    item.discount_price ??
    item.price ??
    item.originalPrice ??
    0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
};

const getItemQty = (item) => {
  if (!item) return 1;
  const raw = Number(item.qty ?? item.quantity ?? 1);
  return Number.isFinite(raw) && raw >= 1 ? raw : 1;
};

const stripeElementOptions = {
  style: {
    base: {
      fontSize: "15px",
      lineHeight: "1.5",
      color: "#1f2937",
      "::placeholder": {
        color: "#9ca3af",
      },
    },
    invalid: {
      color: "#ef4444",
    },
  },
};

const StripeCardForm = ({
  user,
  shippingAddress,
  totalPrice,
  hasItems,
  nameOnCard,
  setNameOnCard,
  billingAddress,
  setBillingAddress,
  submitting,
  setSubmitting,
  saveOrderAndRedirect,
  inputClass,
  labelClass,
}) => {
  const stripe = useStripe();
  const elements = useElements();

  const paymentHandler = async (e) => {
    e.preventDefault();
    if (submitting) return;

    if (!hasItems) {
      toast.error("Your cart is empty.");
      return;
    }

    if (!stripe || !elements) {
      toast.error("Stripe is still loading. Please wait a moment.");
      return;
    }

    if (!nameOnCard.trim() || !billingAddress.trim()) {
      toast.error("Please enter the name on card and billing address.");
      return;
    }

    const amountInCents = Math.round(Number(totalPrice) * 100);
    if (!Number.isFinite(amountInCents) || amountInCents <= 0) {
      toast.error("Order total must be greater than $0.00.");
      return;
    }

    setSubmitting(true);
    try {
      const config = {
        headers: { "Content-Type": "application/json" },
        withCredentials: true,
      };

      const { data } = await axios.post(
        `${server}/payment/process`,
        { amount: amountInCents },
        config
      );

      const clientSecret = data.client_secret;
      const cardElement = elements.getElement(CardNumberElement);

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            name: nameOnCard.trim() || user?.name,
            email: user?.email,
            address: {
              line1: billingAddress.trim(),
              city: shippingAddress?.city || "",
              postal_code: shippingAddress?.zipCode || "",
              country: shippingAddress?.country || undefined,
            },
          },
        },
      });

      if (result.error) {
        toast.error(result.error.message || "Payment failed");
      } else if (result.paymentIntent?.status === "succeeded") {
        await saveOrderAndRedirect({
          id: result.paymentIntent.id,
          status: result.paymentIntent.status,
          type: "Credit Card",
        });
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Payment failed. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={paymentHandler} className="mt-5 space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Name On Card</label>
          <input
            type="text"
            value={nameOnCard}
            onChange={(e) => setNameOnCard(e.target.value)}
            placeholder="Name on card"
            className={inputClass}
            required
          />
        </div>
        <div>
          <label className={labelClass}>Exp Date</label>
          <div className={`${inputClass} flex items-center`}>
            <CardExpiryElement options={stripeElementOptions} className="w-full" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Card Number</label>
          <div className={`${inputClass} flex items-center`}>
            <CardNumberElement options={stripeElementOptions} className="w-full" />
          </div>
        </div>
        <div>
          <label className={labelClass}>CVC</label>
          <div className={`${inputClass} flex items-center`}>
            <CardCvcElement options={stripeElementOptions} className="w-full" />
          </div>
        </div>
      </div>

      <div>
        <label className={labelClass}>Billing Address</label>
        <input
          type="text"
          value={billingAddress}
          onChange={(e) => setBillingAddress(e.target.value)}
          placeholder="Enter billing address"
          className={inputClass}
          required
        />
      </div>

      <button
        type="submit"
        disabled={submitting || !stripe || !hasItems}
        className="px-10 h-11 bg-[#f63b60] hover:bg-[#e02d50] disabled:opacity-60 text-white font-semibold rounded-md shadow-sm transition cursor-pointer"
      >
        {submitting ? "Processing..." : "Submit"}
      </button>
    </form>
  );
};

const Payment = ({ stripeConfigured = false }) => {
  const { user } = useSelector((state) => state.user);
  const { cart } = useSelector((state) => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [storedOrder] = useState(() => location.state || loadLatestOrder());
  const [select, setSelect] = useState(1);
  const [submitting, setSubmitting] = useState(false);

  // Live cart from Redux, falling back to storedOrder.cart if Redux is empty
  const activeCart = useMemo(() => {
    if (Array.isArray(cart) && cart.length > 0) return cart;
    if (Array.isArray(storedOrder?.cart) && storedOrder.cart.length > 0) {
      return storedOrder.cart;
    }
    return [];
  }, [cart, storedOrder]);

  // Shipping address from checkout, falling back to user's default saved address
  const shippingAddress = useMemo(() => {
    if (storedOrder?.shippingAddress?.address1) {
      return storedOrder.shippingAddress;
    }
    const defaultAddr =
      user?.addresses?.find(
        (a) => a.addressType?.toLowerCase() === "default"
      ) || user?.addresses?.[0];

    if (!defaultAddr) return {};
    return {
      fullName: user?.name || "",
      email: user?.email || "",
      phoneNumber: user?.phoneNumber || "",
      address1: defaultAddr.address1 || "",
      address2: defaultAddr.address2 || "",
      zipCode: defaultAddr.zipCode || "",
      country: defaultAddr.country || "",
      city: defaultAddr.city || "",
    };
  }, [storedOrder, user]);

  const [nameOnCard, setNameOnCard] = useState(
    () => storedOrder?.shippingAddress?.fullName || user?.name || ""
  );
  const [billingAddress, setBillingAddress] = useState(
    () => storedOrder?.shippingAddress?.address1 || shippingAddress?.address1 || ""
  );
  const [couponCode, setCouponCode] = useState("");
  const [discountPrice, setDiscountPrice] = useState(
    () => Number(storedOrder?.discountPrice || 0)
  );

  // Live dynamic price calculations from activeCart
  const subTotalPrice = useMemo(() => {
    return activeCart.reduce(
      (acc, item) => acc + getItemQty(item) * getItemPrice(item),
      0
    );
  }, [activeCart]);

  const shipping = useMemo(() => {
    return subTotalPrice > 0 ? subTotalPrice * 0.1 : 0;
  }, [subTotalPrice]);

  const effectiveDiscount = useMemo(() => {
    if (subTotalPrice <= 0) return 0;
    return Math.min(discountPrice, subTotalPrice + shipping);
  }, [discountPrice, subTotalPrice, shipping]);

  const totalPrice = useMemo(() => {
    const total = Math.max(0, subTotalPrice + shipping - effectiveDiscount);
    return total.toFixed(2);
  }, [subTotalPrice, shipping, effectiveDiscount]);

  const saveOrderAndRedirect = async (paymentInfo) => {
    if (activeCart.length === 0) {
      toast.error("Your cart is empty!");
      return;
    }

    if (!shippingAddress?.address1) {
      toast.error("Please fill in your shipping address first.");
      navigate("/checkout");
      return;
    }

    const payload = {
      cart: activeCart,
      shippingAddress,
      user: user || storedOrder?.user,
      totalPrice: Number(totalPrice),
      paymentInfo,
    };

    await axios.post(`${server}/order/create-order`, payload, {
      headers: { "Content-Type": "application/json" },
      withCredentials: true,
    });

    await dispatch(clearCart());
    localStorage.removeItem("latestOrder");
    toast.success("Order successful!");
    navigate("/order/success");
  };

  const handlePaypalPayment = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await saveOrderAndRedirect({ status: "succeeded", type: "PayPal" });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Could not place order. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCashOnDelivery = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      await saveOrderAndRedirect({ type: "Cash On Delivery" });
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Could not place order. Try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    const trimmed = couponCode.trim();
    if (!trimmed) {
      toast.error("Please enter a coupon code");
      return;
    }

    try {
      const { data } = await axios.get(
        `${server}/coupen/get-coupen-value/${encodeURIComponent(trimmed)}`
      );

      if (data?.coupenCode) {
        const shopId = data.coupenCode.shop?._id || data.coupenCode.shopId;
        const couponValue = Number(data.coupenCode.value || 0);

        const eligibleItems = activeCart.filter(
          (item) => (item.shopId || item.shop?._id) === shopId
        );

        if (shopId && eligibleItems.length === 0) {
          toast.error("Coupon code is not valid for this shop's items");
          setCouponCode("");
          return;
        }

        const eligiblePrice =
          eligibleItems.length > 0
            ? eligibleItems.reduce(
                (acc, item) => acc + getItemQty(item) * getItemPrice(item),
                0
              )
            : subTotalPrice;

        const discount = (eligiblePrice * couponValue) / 100;
        setDiscountPrice(discount);
        setCouponCode("");
        toast.success(`Coupon applied! ${couponValue}% off`);
      } else {
        toast.error("Coupon code doesn't exist!");
        setCouponCode("");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Coupon code doesn't exist!"
      );
      setCouponCode("");
    }
  };

  const inputClass =
    "w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm text-gray-800 outline-none focus:border-[#f63b60] focus:ring-2 focus:ring-pink-100 transition";
  const labelClass = "block text-sm font-medium text-gray-700 pb-1.5";

  return (
    <div className="w-full bg-[#f6f6f5] min-h-[75vh] pb-12">
      <CheckoutSteps active={2} />

      <div className="w-full flex flex-col items-center py-6 sm:py-8 px-4">
        {activeCart.length === 0 && (
          <div className="w-full max-w-6xl mb-6 rounded-md border border-pink-200 bg-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm">
            <div>
              <h3 className="text-base font-semibold text-gray-900">
                Your cart is currently empty
              </h3>
              <p className="text-sm text-gray-500">
                Add products to your cart before completing payment.
              </p>
            </div>
            <Link
              to="/products"
              className="px-5 py-2 rounded-md bg-[#f63b60] hover:bg-[#e02d50] text-white text-sm font-semibold transition"
            >
              Browse Products
            </Link>
          </div>
        )}

        <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-6 items-start">
          {/* Left: Payment Methods Card */}
          <div className="w-full lg:w-[65%] bg-white rounded-md p-5 sm:p-7 shadow-sm border border-gray-100">
            {/* Option 1: Debit / Credit Card (Stripe) */}
            <div className="border-b border-gray-200 pb-5">
              <button
                type="button"
                onClick={() => setSelect(1)}
                className="w-full flex items-center gap-3 text-left cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full border-2 border-gray-800 flex items-center justify-center shrink-0">
                  {select === 1 && (
                    <span className="w-2.5 h-2.5 rounded-full bg-gray-800" />
                  )}
                </span>
                <span className="text-base sm:text-lg font-semibold text-gray-900">
                  Pay with Debit/credit card
                </span>
              </button>

              {select === 1 &&
                (stripeConfigured ? (
                  <StripeCardForm
                    user={user}
                    shippingAddress={shippingAddress}
                    totalPrice={totalPrice}
                    hasItems={activeCart.length > 0}
                    nameOnCard={nameOnCard}
                    setNameOnCard={setNameOnCard}
                    billingAddress={billingAddress}
                    setBillingAddress={setBillingAddress}
                    submitting={submitting}
                    setSubmitting={setSubmitting}
                    saveOrderAndRedirect={saveOrderAndRedirect}
                    inputClass={inputClass}
                    labelClass={labelClass}
                  />
                ) : (
                  <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    Stripe keys are not configured yet. Add{" "}
                    <code className="font-semibold">STRIPE_API_KEY</code> and{" "}
                    <code className="font-semibold">STRIPE_SECRET_KEY</code> to{" "}
                    <code className="font-semibold">backend/src/config/.env</code>{" "}
                    and restart the backend server to enable card payments, or
                    use Cash on Delivery below.
                  </div>
                ))}
            </div>

            
            {/* Option 3: Cash on Delivery */}
            <div className="pt-5">
              <button
                type="button"
                onClick={() => setSelect(3)}
                className="w-full flex items-center gap-3 text-left cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full border-2 border-gray-800 flex items-center justify-center shrink-0">
                  {select === 3 && (
                    <span className="w-2.5 h-2.5 rounded-full bg-gray-800" />
                  )}
                </span>
                <span className="text-base sm:text-lg font-semibold text-gray-900">
                  Cash on Delivery
                </span>
              </button>

              {select === 3 && (
                <form onSubmit={handleCashOnDelivery} className="mt-4">
                  <button
                    type="submit"
                    disabled={submitting || activeCart.length === 0}
                    className="px-8 h-11 bg-[#f63b60] hover:bg-[#e02d50] disabled:opacity-60 text-white font-semibold rounded-md shadow-sm transition cursor-pointer"
                  >
                    {submitting ? "Placing Order..." : "Confirm"}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Dynamic Order Summary Card */}
          <div className="w-full lg:w-[35%] bg-white rounded-md p-5 sm:p-7 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center pb-3">
              <span className="text-base text-gray-500">subtotal:</span>
              <span className="text-lg font-semibold text-gray-900">
                ${subTotalPrice.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center pb-3">
              <span className="text-base text-gray-500">shipping:</span>
              <span className="text-lg font-semibold text-gray-900">
                {shipping > 0 ? `$${shipping.toFixed(2)}` : "-"}
              </span>
            </div>

            <div className="flex justify-between items-center border-b border-gray-200 pb-4">
              <span className="text-base text-gray-500">Discount:</span>
              <div className="flex items-center gap-2">
                <span className="text-lg font-semibold text-gray-900">
                  {effectiveDiscount > 0
                    ? `$ ${effectiveDiscount.toFixed(2)}`
                    : "-"}
                </span>
                {effectiveDiscount > 0 && (
                  <button
                    type="button"
                    onClick={() => setDiscountPrice(0)}
                    className="text-xs text-[#f63b60] hover:underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            <div className="flex justify-end pt-4 pb-2">
              <span className="text-xl font-bold text-gray-900">
                ${totalPrice}
              </span>
            </div>

            <form onSubmit={handleCouponSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className={inputClass}
              />
              <button
                type="submit"
                className="w-full h-10 border border-[#f63b60] text-center text-[#f63b60] font-semibold rounded-md hover:bg-[#f63b60] hover:text-white transition cursor-pointer"
              >
                Apply code
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payment;
