import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { AiOutlineMoneyCollect } from "react-icons/ai";
import { getShopOrders } from "../../../redux/actions/order";

const WithdrawMoney = () => {
  const dispatch = useDispatch();
  const { seller } = useSelector((state) => state.seller);
  const { orders, isLoading } = useSelector((state) => state.orders);

  useEffect(() => {
    if (seller?._id) {
      dispatch(getShopOrders(seller._id));
    }
  }, [dispatch, seller?._id]);

  const deliveredOrders = (orders || []).filter(
    (order) => order.status === "Delivered"
  );

  const computedBalance =
    deliveredOrders.reduce(
      (acc, order) => acc + Number(order.totalPrice || 0),
      0
    ) * 0.9;

  const availableBalance = (
    seller?.availableBalance !== undefined
      ? Number(seller.availableBalance)
      : computedBalance
  ).toFixed(2);

  return (
    <div className="w-full min-h-[75vh] flex items-center justify-center">
      <div className="w-full max-w-lg bg-white rounded-2xl border border-pink-100 shadow-lg p-8 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-pink-100 to-blue-100 text-blue-700 flex items-center justify-center">
          <AiOutlineMoneyCollect size={32} />
        </div>

        <h2 className="text-2xl font-bold text-gray-900">
          Available Account Balance
        </h2>
        <p className="text-xs text-gray-500 mt-1">
          Calculated from delivered orders (with 10% service charge)
        </p>

        <div className="my-6 py-5 px-6 rounded-2xl bg-gradient-to-r from-pink-50 via-blue-50 to-white border border-pink-100">
          {isLoading ? (
            <p className="text-lg font-semibold text-gray-400">Loading...</p>
          ) : (
            <p className="text-4xl font-extrabold text-blue-700">
              ${availableBalance}
            </p>
          )}
        </div>

        <Link
          to="/dashboard"
          className="inline-block px-6 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 to-blue-600 text-white text-sm font-semibold shadow-sm hover:shadow-md transition"
        >
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
};

export default WithdrawMoney;
