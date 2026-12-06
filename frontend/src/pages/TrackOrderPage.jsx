import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { AiOutlineArrowLeft } from "react-icons/ai";
import { MdOutlineTrackChanges } from "react-icons/md";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import { server } from "../server";

const TRACK_STEPS = [
  "Processing",
  "Transferred to delivery partner",
  "Shipping",
  "Received",
  "On the way",
  "Delivered",
];

const getItemImage = (item) =>
  item?.images?.[0]?.url ||
  item?.image_Url?.[0]?.url ||
  (typeof item?.image_Url === "string" ? item.image_Url : "") ||
  (typeof item?.image === "string" ? item.image : "") ||
  "https://via.placeholder.com/120x120?text=Product";

const getItemPrice = (item) =>
  Number(
    item?.discountPrice ??
      item?.discount_price ??
      item?.originalPrice ??
      item?.original_price ??
      item?.price ??
      0
  );

const getItemQty = (item) => Number(item?.qty ?? item?.quantity ?? 1);

const TrackOrderPage = () => {
  const { id } = useParams();
  const { user } = useSelector((state) => state.user);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      if (!user?._id) return;
      try {
        setLoading(true);
        const { data } = await axios.get(
          `${server}/order/get-all-orders/${user._id}`,
          { withCredentials: true }
        );
        const found = (data.orders || []).find((o) => o._id === id) || null;
        setOrder(found);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id, user?._id]);

  const currentStepIndex = order ? TRACK_STEPS.indexOf(order.status) : -1;
  const totalItemsQty =
    order?.cart?.reduce((sum, item) => sum + getItemQty(item), 0) || 0;
  const customerName =
    order?.shippingAddress?.fullName || order?.user?.name || "Customer";

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-white py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-pink-200 text-pink-600 font-semibold text-sm hover:bg-pink-50 transition shadow-sm"
            >
              <AiOutlineArrowLeft size={16} />
              Back to Profile
            </Link>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl border border-pink-100 shadow-lg p-12 text-center text-gray-500">
              Loading tracking details...
            </div>
          ) : !order ? (
            <div className="bg-white rounded-3xl border border-pink-100 shadow-lg p-12 text-center">
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                Order Not Found
              </h2>
              <p className="text-sm text-gray-500 mb-5">
                We couldnot find this order in your account.
              </p>
              <Link
                to="/profile"
                className="inline-block px-5 py-2.5 rounded-xl bg-pink-500 text-white text-sm font-semibold hover:bg-pink-600 transition"
              >
                Go to Orders
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Tracking Header & Stepper */}
              <div className="bg-white rounded-3xl border border-pink-100 shadow-xl overflow-hidden">
                <div className="bg-gradient-to-r from-pink-500 to-blue-600 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                      <MdOutlineTrackChanges size={24} />
                    </div>
                    <div>
                      <p className="text-xs uppercase tracking-widest text-white/80 font-semibold">
                        Track Order
                      </p>
                      <h1 className="text-xl sm:text-2xl font-bold">
                        #{order._id?.slice(-8).toUpperCase()}
                      </h1>
                    </div>
                  </div>
                  <span className="px-4 py-1.5 rounded-full bg-white text-pink-600 text-xs font-bold">
                    {order.status}
                  </span>
                </div>

                <div className="p-6 sm:p-8">
                  {order.status === "Processing refund" ||
                  order.status === "Refund Success" ? (
                    <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold text-center">
                      Current Refund Status: {order.status}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                      {TRACK_STEPS.map((step, idx) => {
                        const isDone =
                          currentStepIndex !== -1 && idx <= currentStepIndex;
                        return (
                          <div
                            key={step}
                            className={`p-3 rounded-2xl border text-center transition ${
                              isDone
                                ? "bg-blue-50 border-blue-300 text-blue-800"
                                : "bg-gray-50 border-gray-200 text-gray-400"
                            }`}
                          >
                            <div
                              className={`w-7 h-7 mx-auto mb-2 rounded-full flex items-center justify-center text-xs font-bold ${
                                isDone
                                  ? "bg-blue-600 text-white"
                                  : "bg-gray-200 text-gray-500"
                              }`}
                            >
                              {idx + 1}
                            </div>
                            <p className="text-xs font-semibold leading-tight">
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Order Details (same structure as receipt) */}
              <div className="bg-white rounded-3xl border border-pink-100 shadow-lg overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 sm:p-8 border-b border-dashed border-pink-200 bg-pink-50/30">
                  <div>
                    <h2 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                      Ordered By
                    </h2>
                    <p className="text-base font-bold text-gray-900">
                      {customerName}
                    </p>
                    {order.user?.email && (
                      <p className="text-sm text-gray-600 mt-0.5">
                        {order.user.email}
                      </p>
                    )}
                  </div>
                  <div>
                    <h2 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                      Shipping Address
                    </h2>
                    <p className="text-sm font-medium text-gray-700">
                      {order.shippingAddress?.address1 || "N/A"}
                    </p>
                    <p className="text-sm text-gray-600">
                      {[
                        order.shippingAddress?.city,
                        order.shippingAddress?.country,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>

                <div className="p-6 sm:p-8">
                  <h2 className="text-base font-bold text-gray-900 mb-4">
                    Order Items ({totalItemsQty}{" "}
                    {totalItemsQty === 1 ? "item" : "items"})
                  </h2>
                  <div className="divide-y divide-gray-100">
                    {order.cart?.map((item, idx) => {
                      const qty = getItemQty(item);
                      const price = getItemPrice(item);
                      const productSlug = encodeURIComponent(
                        (item?.name || "Product").replace(/\s+/g, "-")
                      );

                      return (
                        <div
                          key={item._id || item.id || idx}
                          className="py-4 flex items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4">
                            <Link to={`/product/${productSlug}`}>
                              <img
                                src={getItemImage(item)}
                                alt={item.name || "Product"}
                                className="w-16 h-16 rounded-xl object-cover border border-pink-100 bg-gray-50"
                              />
                            </Link>
                            <div>
                              <Link
                                to={`/product/${productSlug}`}
                                className="font-semibold text-gray-900 hover:text-pink-600 transition"
                              >
                                {item.name || "Product"}
                              </Link>
                              <p className="text-sm text-gray-600 mt-0.5">
                                Qty: <span className="font-semibold">{qty}</span>{" "}
                                × US$ {price.toFixed(2)}
                              </p>
                            </div>
                          </div>

                          <span className="font-bold text-blue-700">
                            US$ {(price * qty).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-4 pt-4 border-t border-pink-100 flex justify-between items-center">
                    <span className="text-sm font-semibold text-gray-600">
                      Total Amount
                    </span>
                    <span className="text-xl font-bold text-blue-700">
                      US$ {Number(order.totalPrice || 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
};

export default TrackOrderPage;
