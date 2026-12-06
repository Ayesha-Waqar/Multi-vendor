import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "react-hot-toast";
import { BsFillBagFill } from "react-icons/bs";
import {
  AiOutlineArrowLeft,
  AiOutlinePrinter,
  AiFillStar,
} from "react-icons/ai";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import { server } from "../server";
import { getAllProducts } from "../redux/actions/product";
import { getAllEvents } from "../redux/actions/event";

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

const OrderDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.user);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reviewingItemId, setReviewingItemId] = useState(null);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [requestingRefund, setRequestingRefund] = useState(false);

  const handleRefundRequest = async () => {
    if (!order?._id) return;
    try {
      setRequestingRefund(true);
      const { data } = await axios.put(
        `${server}/order/order-refund/${order._id}`,
        { status: "Processing refund" },
        { withCredentials: true }
      );
      toast.success(data.message || "Refund request submitted!");
      setOrder((prev) =>
        prev ? { ...prev, status: data.order?.status || "Processing refund" } : prev
      );
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to request refund"
      );
    } finally {
      setRequestingRefund(false);
    }
  };

  const handleReviewSubmit = async (e, item) => {
    e.preventDefault();
    const productId = item._id || item.id;
    if (!comment.trim()) {
      toast.error("Please write a review before submitting.");
      return;
    }

    try {
      setSubmittingReview(true);
      await axios.put(
        `${server}/product/create-new-review`,
        {
          user,
          comment: comment.trim(),
          productId,
          productName: item.name,
          orderId: order._id,
        },
        { withCredentials: true }
      );
      toast.success("Review submitted successfully!");
      setOrder((prev) =>
        prev
          ? {
              ...prev,
              cart: prev.cart.map((c) =>
                (c._id || c.id) === productId ? { ...c, isReviewed: true } : c
              ),
            }
          : prev
      );
      setReviewingItemId(null);
      setComment("");
      dispatch(getAllProducts());
      dispatch(getAllEvents());
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to submit review"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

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

  const totalItemsQty =
    order?.cart?.reduce((sum, item) => sum + getItemQty(item), 0) || 0;

  const itemsSubtotal =
    order?.cart?.reduce(
      (sum, item) => sum + getItemPrice(item) * getItemQty(item),
      0
    ) || 0;

  const customerName =
    order?.shippingAddress?.fullName || order?.user?.name || "Customer";

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-blue-50 to-white py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Top Action Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-pink-200 text-pink-600 font-semibold text-sm hover:bg-pink-50 transition shadow-sm"
            >
              <AiOutlineArrowLeft size={16} />
              Back to Orders
            </Link>

            {order && (
              <div className="flex items-center gap-3">
                {order.status === "Delivered" && (
                  <button
                    type="button"
                    disabled={requestingRefund}
                    onClick={handleRefundRequest}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 text-white font-semibold text-sm hover:bg-amber-600 transition shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {requestingRefund ? "Requesting..." : "Request Refund"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition shadow-sm cursor-pointer"
                >
                  <AiOutlinePrinter size={16} />
                  Print Receipt
                </button>
              </div>
            )}
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl border border-pink-100 shadow-lg p-12 text-center text-gray-500">
              Loading order receipt...
            </div>
          ) : !order ? (
            <div className="bg-white rounded-3xl border border-pink-100 shadow-lg p-12 text-center">
              <h2 className="text-xl font-bold text-gray-800 mb-2">
                Order Not Found
              </h2>
              <p className="text-sm text-gray-500 mb-5">
                We couldn&apos;t find this order in your account.
              </p>
              <Link
                to="/profile"
                className="inline-block px-5 py-2.5 rounded-xl bg-pink-500 text-white text-sm font-semibold hover:bg-pink-600 transition"
              >
                Go to My Orders
              </Link>
            </div>
          ) : (
            /* Receipt Card */
            <div className="bg-white rounded-3xl border border-pink-100 shadow-xl overflow-hidden">
              {/* Receipt Header */}
              <div className="bg-gradient-to-r from-pink-500 to-blue-600 text-white p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
                    <BsFillBagFill size={22} />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-widest text-white/80 font-semibold">
                      Order Receipt
                    </p>
                    <h1 className="text-xl sm:text-2xl font-bold">
                      #{order._id?.slice(-8).toUpperCase()}
                    </h1>
                    <p className="text-xs text-white/80 font-mono mt-0.5">
                      ID: {order._id}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <span
                    className={`inline-block px-3.5 py-1 rounded-full text-xs font-bold ${
                      order.status === "Delivered"
                        ? "bg-white text-blue-700"
                        : "bg-white text-pink-600"
                    }`}
                  >
                    {order.status}
                  </span>
                  <p className="text-xs text-white/90 mt-2">
                    Ordered on:{" "}
                    {order.createdAt
                      ? new Date(order.createdAt).toLocaleString()
                      : "-"}
                  </p>
                </div>
              </div>

              {/* Customer & Shipping Details */}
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
                  {(order.shippingAddress?.phoneNumber ||
                    order.user?.phoneNumber) && (
                    <p className="text-sm text-gray-600 mt-0.5">
                      Phone:{" "}
                      {order.shippingAddress?.phoneNumber ||
                        order.user?.phoneNumber}
                    </p>
                  )}
                </div>

                <div>
                  <h2 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                    Shipping Address
                  </h2>
                  <div className="text-sm text-gray-700 space-y-0.5">
                    <p className="font-medium">
                      {order.shippingAddress?.address1 || "N/A"}
                    </p>
                    {order.shippingAddress?.address2 && (
                      <p>{order.shippingAddress.address2}</p>
                    )}
                    <p>
                      {[
                        order.shippingAddress?.city,
                        order.shippingAddress?.country,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                    {order.shippingAddress?.zipCode && (
                      <p>Zip Code: {order.shippingAddress.zipCode}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Order Items Receipt List */}
              <div className="p-6 sm:p-8 border-b border-dashed border-pink-200">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-base font-bold text-gray-900">
                    Order Items ({totalItemsQty}{" "}
                    {totalItemsQty === 1 ? "item" : "items"})
                  </h2>
                  <span className="text-xs text-gray-400 font-medium">
                    Click a product to view its page
                  </span>
                </div>

                <div className="divide-y divide-gray-100">
                  {order.cart?.map((item, idx) => {
                    const qty = getItemQty(item);
                    const price = getItemPrice(item);
                    const itemId = item._id || item.id;
                    const productSlug = encodeURIComponent(
                      (item?.name || "Product").replace(/\s+/g, "-")
                    );
                    const isDelivered = order.status === "Delivered";
                    const isReviewOpen = reviewingItemId === itemId;

                    return (
                      <div key={itemId || idx} className="py-4">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4">
                            <Link to={`/product/${productSlug}`}>
                              <img
                                src={getItemImage(item)}
                                alt={item.name || "Product"}
                                className="w-20 h-20 rounded-xl object-cover border border-pink-100 bg-gray-50 shrink-0"
                              />
                            </Link>
                            <div>
                              <Link
                                to={`/product/${productSlug}`}
                                className="font-semibold text-gray-900 hover:text-pink-600 transition"
                              >
                                {item.name || "Product"}
                              </Link>
                              {item.shop?.name && (
                                <p className="text-xs text-gray-500 mt-0.5">
                                  Shop: {item.shop.name}
                                </p>
                              )}
                              <p className="text-sm text-gray-600 mt-1">
                                Qty: <span className="font-semibold">{qty}</span>{" "}
                                × US$ {price.toFixed(2)}
                              </p>
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                            <span className="font-bold text-gray-900">
                              US$ {(price * qty).toFixed(2)}
                            </span>
                            <div className="flex items-center gap-3 print:hidden">
                              <Link
                                to={`/product/${productSlug}`}
                                className="text-xs font-semibold text-pink-600 hover:underline"
                              >
                                View Product →
                              </Link>

                              {isDelivered && (
                                item.isReviewed ? (
                                  <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 text-xs sm:text-sm font-bold border border-blue-200">
                                    <AiFillStar className="text-amber-400" size={16} />
                                    Reviewed ✓
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setReviewingItemId(
                                        isReviewOpen ? null : itemId
                                      );
                                      setComment("");
                                    }}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 to-blue-600 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg hover:scale-[1.02] transition cursor-pointer"
                                  >
                                    <AiFillStar className="text-amber-300" size={16} />
                                    {isReviewOpen ? "Close Review" : "Write a Review"}
                                  </button>
                                )
                              )}
                            </div>
                          </div>
                        </div>

                        {isDelivered && isReviewOpen && (
                          <form
                            onSubmit={(e) => handleReviewSubmit(e, item)}
                            className="mt-4 p-4 rounded-2xl bg-pink-50/50 border border-pink-100 space-y-3 print:hidden"
                          >
                            <label className="block text-xs font-semibold text-gray-700">
                              Write your review for {item.name}
                            </label>
                            <textarea
                              rows={3}
                              value={comment}
                              onChange={(e) => setComment(e.target.value)}
                              placeholder="Share your experience with this product..."
                              className="w-full rounded-xl border border-pink-200 bg-white p-3 text-sm text-gray-800 outline-none focus:border-pink-400"
                            />
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setReviewingItemId(null);
                                  setComment("");
                                }}
                                className="px-4 py-1.5 rounded-xl border border-gray-200 bg-white text-gray-600 text-xs font-semibold hover:bg-gray-50 transition cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                disabled={submittingReview}
                                className="px-4 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition disabled:opacity-50 cursor-pointer"
                              >
                                {submittingReview
                                  ? "Submitting..."
                                  : "Submit Review"}
                              </button>
                            </div>
                          </form>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Payment & Totals Footer */}
              <div className="p-6 sm:p-8 bg-blue-50/30 grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
                <div className="text-sm text-gray-600 space-y-1">
                  <h3 className="text-xs uppercase tracking-wider text-gray-400 font-bold mb-2">
                    Payment Information
                  </h3>
                  <p>
                    Method:{" "}
                    <span className="font-semibold text-gray-800">
                      {order.paymentInfo?.type || "Cash On Delivery"}
                    </span>
                  </p>
                  <p>
                    Status:{" "}
                    <span className="font-semibold text-gray-800">
                      {order.paymentInfo?.status || "Not Paid"}
                    </span>
                  </p>
                </div>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-gray-600">
                    <span>Items Subtotal ({totalItemsQty} qty)</span>
                    <span>US$ {itemsSubtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Total Paid / Due</span>
                    <span className="text-lg font-extrabold text-blue-700">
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

export default OrderDetailsPage;
