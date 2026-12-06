import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { Button } from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { AiOutlineEye } from "react-icons/ai";
import { getShopOrders } from "../../../redux/actions/order";

const ShowOrders = () => {
  const { isLoading, orders } = useSelector((state) => state.orders);
  const { seller } = useSelector((state) => state.seller);
  const dispatch = useDispatch();

  useEffect(() => {
    if (seller?._id) {
      dispatch(getShopOrders(seller._id));
    }
  }, [dispatch, seller?._id]);

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      width: 220,
    },
    {
      field: "customer",
      headerName: "Customer",
      width: 160,
    },
    {
      field: "items",
      headerName: "Products",
      width: 220,
    },
    {
      field: "itemsQty",
      headerName: "Items Qty",
      type: "number",
      width: 110,
    },
    {
      field: "total",
      headerName: "Total",
      width: 120,
    },
    {
      field: "status",
      headerName: "Status",
      width: 150,
      renderCell: (params) => (
        <option>
            <value>
                 <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            params.value === "Delivered"
              ? "bg-blue-100 text-blue-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {params.value}
        </span>
            </value>
            <value>
                 <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            params.value === "Delivered"
              ? "bg-blue-100 text-blue-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {params.value}
        </span>
            </value>
            <value>
                 <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            params.value === "Delivered"
              ? "bg-blue-100 text-blue-700"
              : "bg-blue-100 text-blue-700"
          }`}
        >
          {params.value}
        </span>
            </value>
        </option>
       
      ),
    },
    {
      field: "preview",
      headerName: "View",
      sortable: false,
      width: 90,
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

export default ShowOrders;
