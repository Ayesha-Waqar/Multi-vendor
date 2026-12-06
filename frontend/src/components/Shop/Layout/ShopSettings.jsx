import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "react-hot-toast";
import { AiOutlineCamera } from "react-icons/ai";
import { server } from "../../../server";
import { loadSeller } from "../../../redux/actions/user";

const ShopSettings = () => {
  const dispatch = useDispatch();
  const { seller } = useSelector((state) => state.seller);

  const [name, setName] = useState(seller?.name || "");
  const [description, setDescription] = useState(seller?.description || "");
  const [address, setAddress] = useState(seller?.address || "");
  const [phoneNumber, setPhoneNumber] = useState(seller?.phoneNumber || "");
  const [zipCode, setZipCode] = useState(seller?.zipCode || "");
  const [avatar, setAvatar] = useState("");
  const [avatarPreview, setAvatarPreview] = useState(
    seller?.avatar?.url || ""
  );
  const [saving, setSaving] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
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
      setSaving(true);
      const payload = {
        name,
        description,
        address,
        phoneNumber,
        zipCode,
      };
      if (avatar) {
        payload.avatar = avatar;
      }

      const { data } = await axios.put(
        `${server}/shop/update-shop-info`,
        payload,
        { withCredentials: true }
      );

      toast.success(data.message || "Shop updated successfully!");
      setAvatar("");
      dispatch(loadSeller());
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update shop");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white rounded-2xl border border-pink-100 shadow-lg p-6 sm:p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-1">Edit Shop</h2>
      <p className="text-sm text-gray-500 mb-6">
        Update your shop details and profile picture.
      </p>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Shop Avatar */}
        <div className="flex justify-center">
          <div className="relative">
            <img
              src={
                avatarPreview ||
                "https://img.freepik.com/free-vector/blue-circle-with-white-user_78370-4707.jpg"
              }
              alt={name || "Shop"}
              className="w-28 h-28 rounded-full object-cover border-4 border-pink-100 shadow-sm"
            />
            <label
              htmlFor="shop-avatar-input"
              className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-pink-500 hover:bg-pink-600 text-white flex items-center justify-center cursor-pointer shadow-md transition"
            >
              <AiOutlineCamera size={18} />
              <input
                id="shop-avatar-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Shop Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter shop name"
            className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-blue-400 outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Shop Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe your shop..."
            className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-blue-400 outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">
            Shop Address
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter shop address"
            className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-blue-400 outline-none text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Phone Number
            </label>
            <input
              type="number"
              required
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number"
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-blue-400 outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Zip Code
            </label>
            <input
              type="number"
              required
              value={zipCode}
              onChange={(e) => setZipCode(e.target.value)}
              placeholder="Enter zip code"
              className="w-full px-4 py-2.5 rounded-xl border border-pink-200 focus:border-blue-400 outline-none text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 rounded-xl bg-gradient-to-r from-pink-500 to-blue-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition disabled:opacity-50 cursor-pointer"
        >
          {saving ? "Updating..." : "Update Shop"}
        </button>
      </form>
    </div>
  );
};

export default ShopSettings;
