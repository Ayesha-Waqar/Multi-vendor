import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { server } from "../server";

const ResetPasswordPage = ({ isSeller = false }) => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setLoading(true);
      const endpoint = isSeller
        ? `${server}/shop/reset-password/${token}`
        : `${server}/user/reset-password/${token}`;

      const { data } = await axios.put(endpoint, {
        password,
        confirmPassword,
      });

      toast.success(data.message || "Password reset successfully!");
      navigate(isSeller ? "/shop-login" : "/Login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired link");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-light via-white to-accent-light flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-2xl sm:text-3xl font-extrabold text-gray-900">
          {isSeller ? "Reset Seller Password" : "Create New Password"}
        </h2>
      </div>

      <div className="mt-8 mx-auto w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg border-2 border-ink/5 sm:rounded-2xl sm:px-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700">
                New Password
              </label>
              <div className="relative mt-1">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={4}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter new password"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-dark focus:border-brand-dark sm:text-sm pr-10"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400">
                  {showPass ? (
                    <AiOutlineEye
                      className="cursor-pointer"
                      size={20}
                      onClick={() => setShowPass(false)}
                    />
                  ) : (
                    <AiOutlineEyeInvisible
                      className="cursor-pointer"
                      size={20}
                      onClick={() => setShowPass(true)}
                    />
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">
                Confirm New Password
              </label>
              <div className="mt-1">
                <input
                  type={showPass ? "text" : "password"}
                  required
                  minLength={4}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-dark focus:border-brand-dark sm:text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-blue-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition disabled:opacity-50 cursor-pointer"
            >
              {loading ? "Updating..." : "Reset Password"}
            </button>

            <div className="text-center text-sm">
              <Link
                to={isSeller ? "/shop-login" : "/Login"}
                className="font-medium text-blue-600 hover:underline"
              >
                Back to Login
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
