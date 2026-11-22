import { useState, useRef } from "react";
import { AiOutlineCamera, AiOutlineArrowRight, AiOutlineDelete, AiOutlinePlus } from "react-icons/ai";
import { FiLogOut } from "react-icons/fi";
import { MdOutlineTrackChanges } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid } from "@mui/x-data-grid";
import { Link, useNavigate } from "react-router-dom";
import { server } from "../../server";
import axios from "axios";
import toast from 'react-hot-toast';
import { updateUser } from "../../redux/actions/user";

const ProfileInfo = ({ user }) => {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phoneNumber || "");
  const [password, setPassword] = useState("");
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar?.url || "");
  const fileInputRef = useRef(null);

  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.user);

  const handleFileInput = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("File is too large. Max size is 5MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (reader.readyState === 2) {
        setAvatar(reader.result);
        setAvatarPreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await dispatch(
        updateUser({
          email,
          name,
          phoneNumber: phone,
          password: password || undefined,
          avatar: avatar || undefined,
        })
      );
      setAvatar(null);
      setPassword("");
    } catch (err) {
      console.log("error", err);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-semibold mb-8">Profile Information</h2>

      {/* Avatar */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <img
            src={
              avatarPreview ||
              user?.avatar?.url ||
              "https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg?semt=ais_hybrid&w=740&q=80"
            }
            alt="Profile"
            className="w-28 h-28 rounded-full object-cover border-4 border-pink-200"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute bottom-0 right-0 bg-pink-500 hover:bg-pink-600 text-white p-2.5 rounded-full transition shadow-md cursor-pointer"
            title="Change profile photo"
          >
            <AiOutlineCamera size={18} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileInput}
            className="hidden"
          />
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="font-medium text-gray-700">Full Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full mt-2 border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>

          <div>
            <label className="font-medium text-gray-700">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full mt-2 border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>

          <div>
            <label className="font-medium text-gray-700">Phone Number</label>
            <input
              type="text"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full mt-2 border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>

          <div>
            <label className="font-medium text-gray-700">
              Password <span className="text-gray-400 text-xs">(optional)</span>
            </label>
            <input
              type="password"
              value={password}
              placeholder="Enter new password to change"
              onChange={(e) => setPassword(e.target.value)}
              className="w-full mt-2 border rounded-lg px-4 py-2.5 outline-none focus:ring-2 focus:ring-pink-300"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`mt-8 bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-lg transition font-medium ${
            loading ? "opacity-70 cursor-not-allowed" : ""
          }`}
        >
          {loading ? "Saving Changes..." : "Save Changes"}
        </button>
      </form>
    </div>
  );
};

const ProfileContent = ({ active }) => {
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.user);

  const handleLogout = async () => {
    try {
      const { data } = await axios.get(`${server}/user/logout`, { withCredentials: true });
      if (data.success) {
        toast.success("User logged out successfully");
      }
      window.location.reload(true);
      navigate("/login");
    } catch (err) {
      console.log("logout", err);
      toast.error(err.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <>
      {/* PROFILE */}
      {active === 1 && (
        <ProfileInfo key={user?._id || user?.email || "profile-info"} user={user} />
      )}

      {/* ORDERS */}
      {active === 2 && (
        <AllOrders />
      )}

      {/* REFUND ORDERS */}
      {active === 3 && (
        <RefundOrders />
      )}

      {/*Track Orders   */}
      {active === 5 && (
        <TrackOrders />
      )}

      {/* Payment mothods */}
      {active === 6 && (
        <PaymentMethods user={user} />
      )}

      {/* User Address */}
      {active === 7 && (
        <Address user={user} />
      )}

      {/*Track Orders   */}
      {active === 8 && (
        <Logout handleLogout={handleLogout} />
      )}
    </>
  );
};

const AllOrders = () => {
  const Orders = [
    {
      id: "ORD-1001",
      status: "Processing",
      total: 120,
      qty: 1,
    },
    {
      id: "ORD-1002",
      status: "Delivered",
      total: 250,
      qty: 2,
    },
    {
      id: "ORD-1003",
      status: "Shipped",
      total: 80,
      qty: 1,
    },
  ];

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 160,
      flex: 0.8,
      renderCell: (params) => (
        <span className="font-mono text-xs font-semibold text-pink-600">
          #{params.value?.slice(-8).toUpperCase()}
        </span>
      ),
    },

    {
      field: "status",
      headerName: "Status",
      minWidth: 140,
      flex: 0.6,
      renderCell: (params) => {
        const isDelivered = params.row.status === "Delivered";

        return (
          <div className="flex items-center h-full">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${isDelivered
                ? "bg-blue-100 text-blue-700 border-blue-200"
                : "bg-pink-100 text-pink-700 border-pink-200"
                }`}
            >
              {params.row.status}
            </span>
          </div>
        );
      },
    },

    {
      field: "itemsQty",
      headerName: "Qty",
      type: "number",
      minWidth: 80,
      flex: 0.4,
      renderCell: (params) => (
        <span className="font-bold text-black">{params.value}</span>
      ),
    },

    {
      field: "total",
      headerName: "Total",
      minWidth: 120,
      flex: 0.6,
      renderCell: (params) => (
        <span className="font-bold text-blue-700">
          {params.value}
        </span>
      ),
    },

    {
      field: "action",
      headerName: "View",
      minWidth: 90,
      flex: 0.4,
      sortable: false,
      renderCell: (params) => (
        <Link
          to={`/user/order/${params.id}`}
          className="flex items-center h-full"
        >
          <div className="w-9 h-9 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center transition-all duration-300 hover:bg-blue-600 hover:text-white shadow-sm">
            <AiOutlineArrowRight size={18} />
          </div>
        </Link>
      ),
    },
  ];
  const rows = []
  //pushing orders data into rows 
  Orders && Orders.forEach((order) => {
    rows.push({
      id: order.id,
      status: order.status,
      total: `$ ${order.total}`,
      itemsQty: order.qty
    })
  })

  return (
    <div className="w-full bg-white rounded-2xl border border-pink-100 shadow-lg p-6">

      {/* Heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-black">
            My Orders
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View and track all your orders.
          </p>
        </div>

        <div className="bg-gradient-to-r from-pink-100 to-blue-100 text-blue-700 px-4 py-2 rounded-xl font-semibold">
          {rows.length} Orders
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden border border-pink-100">
        <DataGrid
          rows={rows}
          columns={columns}
          autoHeight
          disableRowSelectionOnClick
          pageSizeOptions={[5]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5,
              },
            },
          }}
          sx={{
            border: 0,

            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#FDF2F8",
              color: "#111827",
              fontWeight: "bold",
              fontSize: "15px",
            },

            "& .MuiDataGrid-columnHeaderTitle": {
              fontWeight: 700,
            },

            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#EFF6FF",
            },

            "& .MuiDataGrid-cell": {
              borderColor: "#F3F4F6",
              display: "flex",
              alignItems: "center",
            },

            "& .MuiDataGrid-footerContainer": {
              backgroundColor: "#FFF",
            },
          }}
        />
      </div>
    </div>
  );
}


const RefundOrders = () => {
  const Orders = [
    {
      id: "ORD-1001",
      status: "Processing",
      total: 120,
      qty: 1,
    },
    {
      id: "ORD-1002",
      status: "Delivered",
      total: 250,
      qty: 2,
    },
    {
      id: "ORD-1003",
      status: "Shipped",
      total: 80,
      qty: 1,
    },
  ];

  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 160,
      flex: 0.8,
      renderCell: (params) => (
        <span className="font-mono text-xs font-semibold text-pink-600">
          #{params.value?.slice(-8).toUpperCase()}
        </span>
      ),
    },

    {
      field: "status",
      headerName: "Status",
      minWidth: 140,
      flex: 0.6,
      renderCell: (params) => {
        const isDelivered = params.row.status === "Delivered";

        return (
          <div className="flex items-center h-full">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${isDelivered
                ? "bg-blue-100 text-blue-700 border-blue-200"
                : "bg-pink-100 text-pink-700 border-pink-200"
                }`}
            >
              {params.row.status}
            </span>
          </div>
        );
      },
    },

    {
      field: "itemsQty",
      headerName: "Qty",
      type: "number",
      minWidth: 80,
      flex: 0.4,
      renderCell: (params) => (
        <span className="font-bold text-black">{params.value}</span>
      ),
    },

    {
      field: "total",
      headerName: "Total",
      minWidth: 120,
      flex: 0.6,
      renderCell: (params) => (
        <span className="font-bold text-blue-700">
          {params.value}
        </span>
      ),
    },

    {
      field: "action",
      headerName: "View",
      minWidth: 90,
      flex: 0.4,
      sortable: false,
      renderCell: (params) => (
        <Link
          to={`/user/order/${params.id}`}
          className="flex items-center h-full"
        >
          <div className="w-9 h-9 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center transition-all duration-300 hover:bg-blue-600 hover:text-white shadow-sm">
            <AiOutlineArrowRight size={18} />
          </div>
        </Link>
      ),
    },
  ];
  const rows = []
  //pushing orders data into rows 
  Orders && Orders.forEach((order) => {
    rows.push({
      id: order.id,
      status: order.status,
      total: `$ ${order.total}`,
      itemsQty: order.qty
    })
  })

  return (
    <div className="w-full bg-white rounded-2xl border border-pink-100 shadow-lg p-6">

      {/* Heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-black">
            Refund Orders
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View and track all your refundings .
          </p>
        </div>

        <div className="bg-gradient-to-r from-pink-100 to-blue-100 text-blue-700 px-4 py-2 rounded-xl font-semibold">
          {rows.length} Refunds
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden border border-pink-100">
        <DataGrid
          rows={rows}
          columns={columns}
          autoHeight
          disableRowSelectionOnClick
          pageSizeOptions={[5]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5,
              },
            },
          }}
          sx={{
            border: 0,

            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#FDF2F8",
              color: "#111827",
              fontWeight: "bold",
              fontSize: "15px",
            },

            "& .MuiDataGrid-columnHeaderTitle": {
              fontWeight: 700,
            },

            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#EFF6FF",
            },

            "& .MuiDataGrid-cell": {
              borderColor: "#F3F4F6",
              display: "flex",
              alignItems: "center",
            },

            "& .MuiDataGrid-footerContainer": {
              backgroundColor: "#FFF",
            },
          }}
        />
      </div>
    </div>
  );
}

const TrackOrders = () => {
  const Orders = [
    {
      id: "ORD-1001",
      status: "Processing",
      total: 120,
      qty: 1,
    },
    {
      id: "ORD-1002",
      status: "Delivered",
      total: 250,
      qty: 2,
    },
    {
      id: "ORD-1003",
      status: "Shipped",
      total: 80,
      qty: 1,
    },
  ];
  const columns = [
    {
      field: "id",
      headerName: "Order ID",
      minWidth: 160,
      flex: 0.8,
      renderCell: (params) => (
        <span className="font-mono text-xs font-semibold text-pink-600">
          #{params.value?.slice(-8).toUpperCase()}
        </span>
      ),
    },

    {
      field: "status",
      headerName: "Status",
      minWidth: 140,
      flex: 0.6,
      renderCell: (params) => {
        const isDelivered = params.row.status === "Delivered";

        return (
          <div className="flex items-center h-full">
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${isDelivered
                ? "bg-blue-100 text-blue-700 border-blue-200"
                : "bg-pink-100 text-pink-700 border-pink-200"
                }`}
            >
              {params.row.status}
            </span>
          </div>
        );
      },
    },

    {
      field: "itemsQty",
      headerName: "Qty",
      type: "number",
      minWidth: 80,
      flex: 0.4,
      renderCell: (params) => (
        <span className="font-bold text-black">{params.value}</span>
      ),
    },

    {
      field: "total",
      headerName: "Total",
      minWidth: 120,
      flex: 0.6,
      renderCell: (params) => (
        <span className="font-bold text-blue-700">
          {params.value}
        </span>
      ),
    },

    {
      field: "action",
      headerName: "View",
      minWidth: 90,
      flex: 0.4,
      sortable: false,
      renderCell: (params) => (
        <Link
          to={`/user/order/${params.id}`}
          className="flex items-center h-full"
        >
          <div className="w-9 h-9 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center transition-all duration-300 hover:bg-blue-600 hover:text-white shadow-sm">
            <MdOutlineTrackChanges size={18} />
          </div>
        </Link>
      ),
    },
  ];
  const rows = []
  //pushing orders data into rows 
  Orders && Orders.forEach((order) => {
    rows.push({
      id: order.id,
      status: order.status,
      total: `$ ${order.total}`,
      itemsQty: order.qty
    })
  })
  return (
    <div className="w-full bg-white rounded-2xl border border-pink-100 shadow-lg p-6">

      {/* Heading */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-black">
            Track Orders
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View and track all your orders.
          </p>
        </div>

        <div className="bg-gradient-to-r from-pink-100 to-blue-100 text-blue-700 px-4 py-2 rounded-xl font-semibold">
          {rows.length} Orders
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden border border-pink-100">
        <DataGrid
          rows={rows}
          columns={columns}
          autoHeight
          disableRowSelectionOnClick
          pageSizeOptions={[5]}
          initialState={{
            pagination: {
              paginationModel: {
                pageSize: 5,
              },
            },
          }}
          sx={{
            border: 0,

            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "#FDF2F8",
              color: "#111827",
              fontWeight: "bold",
              fontSize: "15px",
            },

            "& .MuiDataGrid-columnHeaderTitle": {
              fontWeight: 700,
            },

            "& .MuiDataGrid-row:hover": {
              backgroundColor: "#EFF6FF",
            },

            "& .MuiDataGrid-cell": {
              borderColor: "#F3F4F6",
              display: "flex",
              alignItems: "center",
            },

            "& .MuiDataGrid-footerContainer": {
              backgroundColor: "#FFF",
            },
          }}
        />
      </div>
    </div>
  );
}

const PaymentMethods = ({ user }) => {
  return (
    <div className="w-full bg-white rounded-2xl shadow-md border border-pink-100 p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-black">
          Payment Methods
        </h1>

        <button className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-blue-500 text-white px-4 py-2 rounded-lg font-medium hover:opacity-90 transition">
          <AiOutlinePlus />
          Add New
        </button>
      </div>

      {/* Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 bg-gradient-to-r from-pink-50 to-blue-50 border border-pink-100 rounded-xl p-5">

        {/* Left */}
        <div className="flex items-center gap-4">
          <img
            src="https://i.pinimg.com/1200x/03/3e/df/033edf77c44a4befc165cce011c42ccc.jpg"
            alt="Visa Card"
            className="w-32 h-20 object-contain"
          />

          <div>
            <h5 className="text-lg font-semibold text-black">
              {user?.name}
            </h5>

            <p className="text-gray-500 text-sm">
              Visa Debit Card
            </p>
          </div>
        </div>

        {/* Middle */}
        <div className="space-y-1">
          <h6 className="text-lg font-semibold tracking-widest text-blue-700">
            **** **** **** 1234
          </h6>

          <p className="text-gray-500 text-sm">
            Expires: 08/2028
          </p>
        </div>

        {/* Right */}
        <button className="w-11 h-11 rounded-full bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition flex items-center justify-center">
          <AiOutlineDelete size={22} />
        </button>

      </div>
    </div>
  );
};

const Address = ({ user }) => {
  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-pink-100 p-6">

      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-black">
          My Addresses
        </h1>

        <button className="flex items-center gap-2 bg-gradient-to-r from-pink-500 to-blue-500 text-white px-5 py-2.5 rounded-xl font-medium shadow-md hover:scale-105 transition-all duration-300">
          <AiOutlinePlus />
          Add New
        </button>
      </div>

      {/* Address Card */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 rounded-2xl border border-pink-100 bg-gradient-to-r from-pink-50 via-white to-blue-50 p-6 shadow-sm hover:shadow-lg transition-all duration-300">

        {/* User Info */}
        <div>
          <h3 className="text-xl font-bold text-black">
            {user?.name}
          </h3>

          <span className="inline-block mt-2 px-3 py-1 rounded-full bg-pink-100 text-pink-700 text-xs font-semibold">
            Default Address
          </span>
        </div>

        {/* Address Details */}
        <div className="flex-1">
          <p className="text-gray-700 font-medium">
            📍 134 B Block, Edinburgh, London
          </p>

          <p className="text-blue-700 font-semibold mt-2">
            📞 +92 394 669018
          </p>
        </div>

        {/* Delete Button */}
        <button className="w-12 h-12 rounded-full bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-300 flex items-center justify-center shadow-sm">
          <AiOutlineDelete size={22} />
        </button>

      </div>

    </div>
  );
};

const Logout = ({handleLogout}) => {
  return (
    <div className="w-full bg-white rounded-2xl shadow-md border border-pink-100 p-6">
      <h2 className="text-2xl font-bold text-black mb-2">
        Logout
      </h2>

      <p className="text-gray-500 mb-6">
        Are you sure you want to log out of your account?
      </p>

      <button
        className="flex items-center justify-center gap-2 w-full md:w-56 bg-gradient-to-r from-pink-500 to-blue-500 text-white py-3 rounded-xl font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
        onClick={handleLogout}
      >
        <FiLogOut size={20} />
        Logout
      </button>
    </div>
  );
};


export default ProfileContent;