import { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import toast from "react-hot-toast";
import { server } from "../server";

const ForgotPasswordPage = ({ isSeller = false }) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const endpoint = isSeller
        ? `${server}/shop/forgot-password`
        : `${server}/user/forgot-password`;
      const { data } = await axios.post(endpoint, { email });
      toast.success(data.message || "Reset link sent to your email!");
      setSent(true);
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-light via-white to-accent-light flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-2xl sm:text-3xl font-extrabold text-gray-900">
          {isSeller ? "Seller Forgot Password" : "Forgot Password"}
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Enter your registered email to receive a verification link.
        </p>
      </div>

      <div className="mt-8 mx-auto w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow-lg border-2 border-ink/5 sm:rounded-2xl sm:px-10">
          {sent ? (
            <div className="text-center space-y-4">
              <p className="text-sm text-gray-700 font-medium">
                We have sent a password reset link to{" "}
                <span className="font-bold text-gray-900">{email}</span>. Please
                check your email inbox.
              </p>
              <Link
                to={isSeller ? "/shop-login" : "/Login"}
                className="inline-block w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
              >
                Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-sm font-medium text-gray-700"
                >
                  Email address
                </label>
                <div className="mt-1">
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="appearance-none block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-brand-dark focus:border-brand-dark sm:text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-pink-500 to-blue-600 text-white font-semibold text-sm shadow-md hover:shadow-lg transition disabled:opacity-50 cursor-pointer"
              >
                {loading ? "Sending..." : "Send Verification Link"}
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
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
