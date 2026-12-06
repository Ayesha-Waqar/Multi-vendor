import { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-hot-toast";
import { Button } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { AiOutlineEye } from "react-icons/ai";
import { getShopOrders } from "../../../redux/actions/order";
import { server } from "../../../server";

const REFUND_STATUSES = ["Processing refund", "Refund Success"];

const ShowRefunds = () => {
  const { isLoading, orders } = useSelector((state) => state.orders);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (seller?._id) {
      dispatch(getShopOrders(seller._id));
    }
  }, [dispatch, seller?._id]);

  const handleRefundStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await axios.put(
        `${server}/order/update-order-status/${orderId}`,
        { status: newStatus },
        { withCredentials: true }
      );
      toast.success("Refund status updated!");
      if (seller?._id) {
        dispatch(getShopOrders(seller._id));
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update refund status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const refundOrders = (orders || []).filter(
    (order) =>
      order.status === "Processing refund" || order.status === "Refund Success"
  );

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      width: 210,
    },
    {
      field: "customer",
      headerName: "Customer",
      width: 150,
    },
    {
      field: "items",
      headerName: "Products",
      width: 200,
    },
    {
      field: "itemsQty",
      headerName: "Items Qty",
      type: "number",
      width: 100,
    },
    {
      field: "total",
      headerName: "Total",
      width: 110,
    },
    {
      field: "status",
      headerName: "Refund Status",
      width: 210,
      renderCell: (params) => {
        const currentStatus = params.value || "Processing refund";
        const statusOptions = REFUND_STATUSES.includes(currentStatus)
          ? REFUND_STATUSES
          : [currentStatus, ...REFUND_STATUSES];

        return (
          <select
            value={currentStatus}
            disabled={updatingId === params.row.id}
            onChange={(e) =>
              handleRefundStatusChange(params.row.id, e.target.value)
            }
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border outline-none cursor-pointer transition ${
              currentStatus === "Refund Success"
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-amber-50 text-amber-700 border-amber-200"
            } disabled:opacity-50`}
          >
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        );
      },
    },
    {
      field: "preview",
      headerName: "View",
      sortable: false,
      width: 80,
      renderCell: (params) => {
        const firstProduct = params.row.firstProductName;
        if (!firstProduct) return null;
        const slug = encodeURIComponent(
          firstProduct.trim().replace(/\s+/g, "-")
        );

        return (
          <Link to={`/product/${slug}`}>
            <Button>
              <AiOutlineEye size={18} />
            </Button>
          </Link>
        );
      },
    },
  ];

  const rows = refundOrders.map((order) => ({
    id: order._id,
    customer:
      order.shippingAddress?.fullName || order.user?.name || "Customer",
    items:
      order.cart?.map((item) => item.name).filter(Boolean).join(", ") || "N/A",
    itemsQty:
      order.cart?.reduce(
        (sum, item) => sum + Number(item.qty ?? item.quantity ?? 1),
        0
      ) || 0,
    total: `$ ${Number(order.totalPrice || 0).toFixed(2)}`,
    status: order.status,
    firstProductName: order.cart?.[0]?.name || "",
  }));

  return (
    <div className="w-full overflow-x-auto bg-white rounded-xl border border-blue-100 shadow-sm">
      <DataGrid
        rows={rows}
        columns={columns}
        loading={isLoading}
        disableRowSelectionOnClick
        pageSizeOptions={[5, 10, 20]}
        initialState={{
          pagination: {
            paginationModel: {
              pageSize: 10,
              page: 0,
            },
          },
        }}
      />
    </div>
  );
};

export default ShowRefunds;
