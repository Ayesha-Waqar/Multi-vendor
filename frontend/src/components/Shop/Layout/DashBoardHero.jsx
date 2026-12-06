import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { DataGrid } from "@mui/x-data-grid";
import { AiOutlineArrowRight, AiOutlineMoneyCollect } from "react-icons/ai";
import { MdBorderClear } from "react-icons/md";
import { FiPackage } from "react-icons/fi";
import { getShopOrders } from "../../../redux/actions/order";
import { getProducts } from "../../../redux/actions/product";

const DashBoardHero = () => {
  const dispatch = useDispatch();
  const { seller } = useSelector((state) => state.seller);
  const { orders, isLoading } = useSelector((state) => state.orders);
  const { products } = useSelector((state) => state.products);

  useEffect(() => {
    if (seller?._id) {
      dispatch(getShopOrders(seller._id));
      dispatch(getProducts(seller._id));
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

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 180,
      flex: 0.8,
    },
    {
      field: "status",
      headerName: "Status",
      minWidth: 150,
      flex: 0.7,
      renderCell: (params) => (
        <span
          className={`text-xs font-semibold ${
            params.value === "Delivered"
              ? "text-green-600"
              : params.value === "Refund Success"
              ? "text-blue-600"
              : "text-pink-600"
          }`}
        >
          {params.value}
        </span>
      ),
    },
    {
      field: "itemsQty",
      headerName: "Items Qty",
      type: "number",
      minWidth: 120,
      flex: 0.5,
    },
    {
      field: "total",
      headerName: "Total",
      minWidth: 130,
      flex: 0.6,
    },
    {
      field: "action",
      headerName: "",
      minWidth: 80,
      flex: 0.3,
      sortable: false,
      renderCell: () => (
        <Link
          to="/dashboard-orders"
          className="flex items-center justify-center h-full text-gray-600 hover:text-blue-600 transition"
        >
          <AiOutlineArrowRight size={18} />
        </Link>
      ),
    },
  ];

  const rows = (orders || []).map((order) => ({
    id: order._id,
    status: order.status || "Processing",
    itemsQty:
      order.cart?.reduce(
        (sum, item) => sum + Number(item.qty ?? item.quantity ?? 1),
        0
      ) || 0,
    total: `US$ ${Number(order.totalPrice || 0).toFixed(2)}`,
  }));

  return (
    <div className="w-full">
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">
        Overview
      </h2>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
        {/* Account Balance Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col justify-between min-h-[140px]">
          <div className="flex items-start gap-3">
            <AiOutlineMoneyCollect
              size={26}
              className="text-gray-600 shrink-0 mt-0.5"
            />
            <div>
              <h3 className="text-sm sm:text-base font-medium text-gray-600 leading-snug">
                Account Balance{" "}
                <span className="text-xs text-gray-400">
                  (with 10% service charge)
                </span>
              </h3>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                ${availableBalance}
              </p>
            </div>
          </div>

          <Link
            to="/dashboard-withdrawMoney"
            className="text-sm font-medium text-[#077f9c] hover:underline mt-4 inline-block"
          >
            Withdraw Money
          </Link>
        </div>

        {/* All Orders Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col justify-between min-h-[140px]">
          <div className="flex items-start gap-3">
            <MdBorderClear
              size={26}
              className="text-gray-600 shrink-0 mt-0.5"
            />
            <div>
              <h3 className="text-sm sm:text-base font-medium text-gray-600">
                All Orders
              </h3>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {orders?.length || 0}
              </p>
            </div>
          </div>

          <Link
            to="/dashboard-orders"
            className="text-sm font-medium text-[#077f9c] hover:underline mt-4 inline-block"
          >
            View Orders
          </Link>
        </div>

        {/* All Products Card */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 flex flex-col justify-between min-h-[140px]">
          <div className="flex items-start gap-3">
            <FiPackage size={24} className="text-gray-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm sm:text-base font-medium text-gray-600">
                All Products
              </h3>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {products?.length || 0}
              </p>
            </div>
          </div>

          <Link
            to="/dashboard-products"
            className="text-sm font-medium text-[#077f9c] hover:underline mt-4 inline-block"
          >
            View Products
          </Link>
        </div>
      </div>

      {/* Latest Orders */}
      <h2 className="text-xl sm:text-2xl font-semibold text-gray-800 mb-4">
        Latest Orders
      </h2>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        <DataGrid
          rows={rows}
          columns={columns}
          loading={isLoading}
          autoHeight
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5,
                page: 0,
              },
            },
          }}
        />
      </div>
    </div>
  );
};

export default DashBoardHero;
