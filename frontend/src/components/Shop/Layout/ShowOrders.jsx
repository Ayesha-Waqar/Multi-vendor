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

const ORDER_STATUSES = [
  "Processing",
  "Transferred to delivery partner",
  "Shipping",
  "Received",
  "On the way",
  "Delivered",
  "Processing refund",
  "Refund Success",
];

const ShowOrders = () => {
  const { isLoading, orders } = useSelector((state) => state.orders);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();
  const [updatingId, setUpdatingId] = useState(null);

  useEffect(() => {
    if (seller?._id) {
      dispatch(getShopOrders(seller._id));
    }
  }, [dispatch, seller?._id]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      await axios.put(
        `${server}/order/update-order-status/${orderId}`,
        { status: newStatus },
        { withCredentials: true }
      );
      toast.success("Order status updated!");
      if (seller?._id) {
        dispatch(getShopOrders(seller._id));
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to update order status"
      );
    } finally {
      setUpdatingId(null);
    }
  };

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
      headerName: "Status",
      width: 240,
      renderCell: (params) => {
        const currentStatus = params.value || "Processing";
        const statusOptions = ORDER_STATUSES.includes(currentStatus)
          ? ORDER_STATUSES
          : [currentStatus, ...ORDER_STATUSES];

        return (
          <select
            value={currentStatus}
            disabled={updatingId === params.row.id}
            onChange={(e) => handleStatusChange(params.row.id, e.target.value)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border outline-none cursor-pointer transition ${
              currentStatus === "Delivered"
                ? "bg-blue-50 text-blue-700 border-blue-200"
                : "bg-pink-50 text-pink-700 border-pink-200"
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

  const rows =
    orders?.map((order) => ({
      id: order._id,
      customer:
        order.shippingAddress?.fullName || order.user?.name || "Customer",
      items:
        order.cart?.map((item) => item.name).filter(Boolean).join(", ") ||
        "N/A",
      itemsQty:
        order.cart?.reduce(
          (sum, item) => sum + Number(item.qty ?? item.quantity ?? 1),
          0
        ) || 0,
      total: `$ ${Number(order.totalPrice || 0).toFixed(2)}`,
      status: order.status || "Processing",
      firstProductName: order.cart?.[0]?.name || "",
    })) || [];

  return (
    <div style={{ width: "100%" }}>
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

export default ShowOrders;
