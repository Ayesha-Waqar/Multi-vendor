import { useState, useRef ,  useMemo, useEffect   } from "react";
import { Country, State } from "country-state-city";
import { AiOutlineCamera, AiOutlineArrowRight, AiOutlineDelete, AiOutlinePlus, AiOutlineClose } from "react-icons/ai";
import { FiLogOut } from "react-icons/fi";
import { FaEye, FaEyeSlash, FaLock } from "react-icons/fa";
import { MdOutlineTrackChanges } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import { DataGrid } from "@mui/x-data-grid";
import { Link, useNavigate } from "react-router-dom";
import { server } from "../../server";
import axios from "axios";
import toast from 'react-hot-toast';
import { updateUser, updateUserAddress, deleteUserAddress } from "../../redux/actions/user";
import {getUserOrders} from "../../redux/actions/order"

const ProfileInfo = ({ user }) => {
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phoneNumber || "");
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

          {/* <div>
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
          </div> */}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`mt-8 bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-lg transition font-medium ${loading ? "opacity-70 cursor-not-allowed" : ""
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
        <AllOrders user={user}/>
      )}

      {/* REFUND ORDERS */}
      {active === 3 && (
        <RefundOrders user={user} />
      )}

      {/*Track Orders   */}
      {active === 5 && (
        <TrackOrders user={user} />
      )}

      {/* Payment mothods */}
      {active === 6 && (
        <UpdatePassword user={user} />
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

const AllOrders = ({ user }) => {

  const {orders} = useSelector((state)=>state.orders)
  const dispatch = useDispatch()
  useEffect(()=>{
    try{
      dispatch(getUserOrders(user._id))
    }
    catch(err){
      console.log("")
    }
  },[])
  // console.log("order" , orders)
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
  orders && orders.forEach((order) => {
    rows.push({
      id: order._id,
      status: order.status,
      total: `$ ${order.totalPrice}`,
      itemsQty:
        order.cart?.reduce(
          (total, item) => total + Number(item.qty ?? item.quantity ?? 1),
          0
        ) || 0,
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


const RefundOrders = ({ user }) => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchRefundOrders = async () => {
      if (!user?._id) return;
      try {
        const { data } = await axios.get(
          `${server}/order/get-all-orders/${user._id}`,
          { withCredentials: true }
        );
        const refundList = (data.orders || []).filter(
          (order) =>
            order.status === "Processing refund" ||
            order.status === "Refund Success"
        );
        setOrders(refundList);
      } catch (error) {
        console.log(error);
      }
    };

    fetchRefundOrders();
  }, [user?._id]);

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
  const rows = [];
  orders &&
    orders.forEach((order) => {
      rows.push({
        id: order._id,
        status: order.status,
        total: `$ ${Number(order.totalPrice || 0).toFixed(2)}`,
        itemsQty:
          order.cart?.reduce(
            (total, item) => total + Number(item.qty ?? item.quantity ?? 1),
            0
          ) || 0,
      });
    });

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

const TrackOrders = ({ user }) => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchTrackOrders = async () => {
      if (!user?._id) return;
      try {
        const { data } = await axios.get(
          `${server}/order/get-all-orders/${user._id}`,
          { withCredentials: true }
        );
        const activeOrders = (data.orders || []).filter(
          (order) => order.status !== "Delivered"
        );
        setOrders(activeOrders);
      } catch (error) {
        console.log(error);
      }
    };

    fetchTrackOrders();
  }, [user?._id]);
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
          to={`/user/track/order/${params.id}`}
          className="flex items-center h-full"
        >
          <div className="w-9 h-9 rounded-lg bg-pink-100 text-pink-600 flex items-center justify-center transition-all duration-300 hover:bg-blue-600 hover:text-white shadow-sm">
            <MdOutlineTrackChanges size={18} />
          </div>
        </Link>
      ),
    },
  ];
  const rows = [];
  orders &&
    orders.forEach((order) => {
      rows.push({
        id: order._id,
        status: order.status,
        total: `$ ${Number(order.totalPrice || 0).toFixed(2)}`,
        itemsQty:
          order.cart?.reduce(
            (total, item) => total + Number(item.qty ?? item.quantity ?? 1),
            0
          ) || 0,
      });
    });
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

const UpdatePassword = ({ user }) => {
  const [formData, setFormData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    old: false,
    new: false,
    confirm: false,
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (formData.newPassword !== formData.confirmPassword) {
      return toast.error("Passwords do not match!");
    }

    if (formData.newPassword.length < 8) {
      return toast.error("Password must be at least 8 characters!");
    }

    if (formData.oldPassword === formData.newPassword) {
      return toast.error("New password must be different from old password!");
    }

    try {
      setLoading(true);

      const { data } = await axios.put(
        `${server}/user/update-user-password`,
        {
          oldPassword: formData.oldPassword,
          newPassword: formData.newPassword,
        },
        { withCredentials: true }
      );

      toast.success(data.message || "Password updated successfully!");

      setFormData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update password!"
      );
    } finally {
      setLoading(false);
    }
  };

  const passwordFields = [
    { label: "Old Password", name: "oldPassword", key: "old" },
    { label: "New Password", name: "newPassword", key: "new" },
    {
      label: "Confirm New Password",
      name: "confirmPassword",
      key: "confirm",
    },
  ];

  return (
    <div className="w-full bg-white rounded-2xl shadow-md border border-pink-100 p-6">

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-black">
          Update Password
        </h1>

        <p className="text-sm text-gray-500 mt-1">
          Change your account password securely.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-xl space-y-6">

        {passwordFields.map((field) => (
          <div key={field.name}>

            <label className="block text-sm font-medium text-gray-700 mb-2">
              {field.label}
            </label>

            <div className="relative">

              <FaLock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />

              <input
                type={showPassword[field.key] ? "text" : "password"}
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={`Enter ${field.label.toLowerCase()}`}
                required
                minLength={field.key !== "old" ? 8 : undefined}
                className="w-full border border-gray-300 rounded-lg py-3 pl-10 pr-12 outline-none focus:border-pink-500 focus:ring-2 focus:ring-pink-100 transition"
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => ({
                    ...prev,
                    [field.key]: !prev[field.key],
                  }))
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-pink-500"
              >
                {showPassword[field.key] ? <FaEyeSlash /> : <FaEye />}
              </button>

            </div>
          </div>
        ))}

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 disabled:cursor-not-allowed text-white font-semibold px-8 py-3 rounded-lg transition duration-300 shadow-sm"
        >
          {loading ? "Updating..." : "Update Password"}
        </button>

      </form>
    </div>
  );
};

const Address = ({ user }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.user);

  const addressTypeData = [{ name: "default" }, { name: "home" }, { name: "office" }];

  const inputClass =
    "w-full border border-gray-300 rounded-lg px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition";
  const labelClass = "block text-sm font-medium text-gray-700 mb-1.5";

  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");
  const [addressType, setAddressType] = useState("");

  const resetForm = () => {
    setCountry("");
    setCity("");
    setZipCode("");
    setAddress1("");
    setAddress2("");
    setAddressType("");
  };

  const closeForm = () => {
    setOpen(false);
    resetForm();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const addressData = {
        country,
        city,
        zipCode,
        address1,
        address2,
        addressType,
      };

      await dispatch(updateUserAddress(addressData));
      closeForm();
    } catch (err) {
      console.log(err);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await dispatch(deleteUserAddress(addressId));
    } catch (err) {
      console.log(err);
    }
  };

  const getTypeBadgeColor = (type) => {
    switch (type) {
      case "home":
        return "bg-green-100 text-green-700";
      case "office":
        return "bg-blue-100 text-blue-700";
      default:
        return "bg-pink-100 text-pink-700";
    }
  };

   const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(
    () => (country ? State.getStatesOfCountry(country) : []),
    [country]
  );

  return (
    <div className="w-full bg-white rounded-2xl shadow-lg border border-pink-100 p-4 sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-black">My Addresses</h1>
          <p className="text-sm text-gray-500 mt-1">
            {user?.addresses?.length || 0} saved address{user?.addresses?.length !== 1 ? "es" : ""}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex items-center justify-center gap-2 w-full sm:w-auto bg-pink-400 text-white px-5 py-2.5 rounded-xl font-medium shadow-md hover:bg-pink-500 active:scale-95 transition-all duration-300"
        >
          <AiOutlinePlus />
          Add New
        </button>
      </div>

      {/* Add Address Modal */}
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-0 sm:p-4"
          onClick={closeForm}
        >
          <div
            className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-2xl sm:rounded-2xl shadow-xl p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5 sm:mb-6">
              <h2 className="text-lg sm:text-2xl font-semibold text-gray-800">
                Add New Address
              </h2>
              <button
                type="button"
                onClick={closeForm}
                aria-label="Close"
                className="w-9 h-9 flex items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 transition"
              >
                <AiOutlineClose size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-5">
              {/* Country & City */}
              {/* <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Country</label>
                  <input
                    type="text"
                    placeholder="Enter country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>City</label>
                  <input
                    type="text"
                    placeholder="Enter city"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
              </div> */}
      
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Country</label>
                  <select
                    value={country}
                    onChange={(e) => {
                      setCountry(e.target.value);
                      setCity("");
                    }}
                    className={inputClass}
                    required
                  >
                    <option value="">Choose your country</option>
                    {country &&
                      !countries.some((c) => c.isoCode === country) && (
                        <option value={country}>{country}</option>
                      )}
                    {countries.map((item) => (
                      <option key={item.isoCode} value={item.isoCode}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={labelClass}>City</label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className={inputClass}
                    required
                  >
                    <option value="">Choose your City</option>
                    {city && !states.some((s) => s.isoCode === city) && (
                      <option value={city}>{city}</option>
                    )}
                    {states.map((item) => (
                      <option key={item.isoCode} value={item.isoCode}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Zip Code & Address Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Zip Code</label>
                  <input
                    type="text"
                    placeholder="Enter zip code"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className={inputClass}
                    required
                  />
                </div>
                <div>
                  <label className={labelClass}>Address Type</label>
                  <select
                    value={addressType}
                    onChange={(e) => setAddressType(e.target.value)}
                    className={`${inputClass} capitalize bg-white`}
                    required
                  >
                    <option value="" disabled>
                      Select address type
                    </option>
                    {addressTypeData.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Address 1 */}
              <div>
                <label className={labelClass}>Address Line 1</label>
                <input
                  type="text"
                  placeholder="House number, street name"
                  value={address1}
                  onChange={(e) => setAddress1(e.target.value)}
                  className={inputClass}
                  required
                />
              </div>

              {/* Address 2 */}
              <div>
                <label className={labelClass}>Address Line 2 (Optional)</label>
                <input
                  type="text"
                  placeholder="Apartment, suite, landmark"
                  value={address2}
                  onChange={(e) => setAddress2(e.target.value)}
                  className={inputClass}
                />
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse sm:flex-row gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeForm}
                  className="w-full sm:w-1/3 border border-gray-300 text-gray-700 font-semibold py-2.5 sm:py-3 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full sm:flex-1 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 sm:py-3 rounded-lg transition duration-300 ${
                    loading ? "opacity-70 cursor-not-allowed" : ""
                  }`}
                >
                  {loading ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dynamic Address Cards */}
      <div className="space-y-4">
        {user?.addresses && user.addresses.length > 0 ? (
          user.addresses.map((addr) => (
            <div
              key={addr._id}
              className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 rounded-2xl border border-pink-100 bg-gradient-to-r from-pink-50 via-white to-blue-50 p-4 sm:p-6 shadow-sm hover:shadow-lg transition-shadow duration-300"
            >
              {/* User Info & Type Badge */}
              <div className="min-w-0 sm:w-40 lg:w-48 shrink-0">
                {/* <h3 className="text-lg sm:text-xl font-bold text-black break-words">
                  {user?.name}
                   {addr.addressType || "Other"}
                </h3> */}
                <h1
                  className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold capitalize ${getTypeBadgeColor(
                    addr.addressType
                  )}`}
                >
                  {addr.addressType || "Other"}
                </h1>
              </div>

              {/* Address Details */}
              <div className="flex-1 min-w-0">
                <p className="text-gray-700 font-medium text-sm sm:text-base break-words">
                   {addr.address1}
                  {addr.address2 ? `, ${addr.address2}` : ""}
                </p>
                <p className="text-gray-600 text-sm mt-1 break-words">
                  {addr.city}
                  {addr.state ? `, ${addr.state}` : ""}
                  {addr.zipCode ? ` - ${addr.zipCode}` : ""}
                </p>
                <p className="text-blue-700 font-semibold text-sm sm:text-base mt-1 break-words">
                   {addr.country}
                </p>
                {user?.phoneNumber && (
                  <p className="text-gray-500 text-sm mt-1">
                     {user.phoneNumber}
                  </p>
                )}
              </div>

              {/* Delete Button */}
              <button
                type="button"
                aria-label="Delete address"
                onClick={() => handleDeleteAddress(addr._id)}
                disabled={loading}
                className="self-end sm:self-center shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-red-100 text-red-600 hover:bg-red-600 hover:text-white transition-all duration-300 flex items-center justify-center shadow-sm disabled:opacity-50"
              >
                <AiOutlineDelete size={20} />
              </button>
            </div>
          ))
        ) : (
          <div className="text-center py-12 rounded-2xl border border-dashed border-pink-200 bg-pink-50/50">
            <p className="text-gray-400 text-lg font-medium">No addresses saved yet</p>
            <p className="text-gray-400 text-sm mt-1">
              Click "Add New" to save your first address
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const Logout = ({ handleLogout }) => {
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