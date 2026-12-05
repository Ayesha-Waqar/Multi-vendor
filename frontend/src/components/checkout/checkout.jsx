import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Country, State } from "country-state-city";
import axios from "axios";
import { toast } from "react-hot-toast";
import { server } from "../../server";

/**
 * Step indicator bar for Checkout flow (1.Shipping -> 2.Payment -> 3.Success).
 */
export const CheckoutSteps = ({ active = 1 }) => {
  const steps = [
    { id: 1, label: "1.Shipping" },
    { id: 2, label: "2.Payment" },
    { id: 3, label: "3.Success" },
  ];

  return (
    <div className="w-full flex justify-center pt-6 pb-2 px-4">
      <div className="flex items-center flex-wrap justify-center">
        {steps.map((step, index) => {
          const isActive = active >= step.id;
          const isLineActive = active > step.id;

          return (
            <React.Fragment key={step.id}>
              <div
                className={`px-5 sm:px-6 h-9 sm:h-10 rounded-full flex items-center justify-center text-sm sm:text-base font-semibold transition-colors ${
                  isActive
                    ? "bg-[#f63b60] text-white shadow-sm"
                    : "bg-[#FDE1E6] text-[#f63b60]"
                }`}
              >
                {step.label}
              </div>

              {index < steps.length - 1 && (
                <div
                  className={`w-8 sm:w-16 md:w-24 h-1 ${
                    isLineActive ? "bg-[#f63b60]" : "bg-[#FDE1E6]"
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

const getItemPrice = (item) => {
  if (!item) return 0;
  const raw =
    item.discountPrice ??
    item.discount_price ??
    item.price ??
    item.originalPrice ??
    0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
};

const getItemQty = (item) => {
  if (!item) return 1;
  const raw = Number(item.qty ?? item.quantity ?? 1);
  return Number.isFinite(raw) && raw >= 1 ? raw : 1;
};

const Checkout = () => {
  const { user } = useSelector((state) => state.user);
  const { cart } = useSelector((state) => state.cart);
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [zipCode, setZipCode] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [address1, setAddress1] = useState("");
  const [address2, setAddress2] = useState("");

  const [showSavedAddresses, setShowSavedAddresses] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [couponCode, setCouponCode] = useState("");
  const [couponCodeData, setCouponCodeData] = useState(null);
  const [discountPrice, setDiscountPrice] = useState(null);

  const countries = useMemo(() => Country.getAllCountries(), []);
  const states = useMemo(
    () => (country ? State.getStatesOfCountry(country) : []),
    [country]
  );

  // Calculations
  const subTotalPrice = useMemo(() => {
    return (cart || []).reduce(
      (acc, item) => acc + getItemQty(item) * getItemPrice(item),
      0
    );
  }, [cart]);

  const shipping = useMemo(() => {
    return subTotalPrice > 0 ? subTotalPrice * 0.1 : 0;
  }, [subTotalPrice]);

  const discountPercentage = couponCodeData ? discountPrice : 0;

  const totalPrice = useMemo(() => {
    const total = subTotalPrice + shipping - (discountPercentage || 0);
    return total > 0 ? total.toFixed(2) : "0.00";
  }, [subTotalPrice, shipping, discountPercentage]);

  // Apply a saved address from user.addresses (Profile -> Addresses)
  const applySavedAddress = (addr) => {
    if (!addr) return;
    setSelectedAddressId(addr._id || addr.address1);
    setAddress1(addr.address1 || "");
    setAddress2(addr.address2 || "");
    setZipCode(addr.zipCode || "");

    // ProfileContent stores country/city as plain text, while checkout dropdowns use ISO codes.
    // Match by isoCode or name (case-insensitive) so both formats populate cleanly.
    const rawCountry = (addr.country || "").trim();
    const matchedCountry = countries.find(
      (c) =>
        c.isoCode.toLowerCase() === rawCountry.toLowerCase() ||
        c.name.toLowerCase() === rawCountry.toLowerCase()
    );

    if (matchedCountry) {
      setCountry(matchedCountry.isoCode);
      const countryStates = State.getStatesOfCountry(matchedCountry.isoCode);
      const rawCity = (addr.city || "").trim();
      const matchedState = countryStates.find(
        (s) =>
          s.isoCode.toLowerCase() === rawCity.toLowerCase() ||
          s.name.toLowerCase() === rawCity.toLowerCase()
      );
      setCity(matchedState ? matchedState.isoCode : rawCity);
    } else {
      setCountry(rawCountry);
      setCity(addr.city || "");
    }

    toast.success(`Applied ${addr.addressType || "saved"} address`);
  };

  // Apply the user's "default" address (or first saved address if none marked default)
  const handleUseDefaultAddress = () => {
    const saved = user?.addresses || [];
    if (saved.length === 0) {
      toast.error("No saved addresses found. Add one in your Profile.");
      return;
    }
    const defaultAddr =
      saved.find((a) => a.addressType?.toLowerCase() === "default") || saved[0];
    applySavedAddress(defaultAddr);
  };

  const handleCouponSubmit = async (e) => {
    e.preventDefault();
    const trimmed = couponCode.trim();
    if (!trimmed) {
      toast.error("Please enter a coupon code");
      return;
    }

    try {
      const { data } = await axios.get(
        `${server}/coupen/get-coupen-value/${encodeURIComponent(trimmed)}`
      );

      if (data?.coupenCode) {
        const shopId = data.coupenCode.shop?._id || data.coupenCode.shopId;
        const couponValue = Number(data.coupenCode.value || 0);

        const eligibleItems = (cart || []).filter(
          (item) => (item.shopId || item.shop?._id) === shopId
        );

        if (shopId && eligibleItems.length === 0) {
          toast.error("Coupon code is not valid for this shop's items");
          setCouponCode("");
          return;
        }

        const eligiblePrice =
          eligibleItems.length > 0
            ? eligibleItems.reduce(
                (acc, item) => acc + getItemQty(item) * getItemPrice(item),
                0
              )
            : subTotalPrice;

        const discount = (eligiblePrice * couponValue) / 100;
        setDiscountPrice(discount);
        setCouponCodeData(data.coupenCode);
        setCouponCode("");
        toast.success(`Coupon applied! ${couponValue}% off`);
      } else {
        toast.error("Coupon code doesn't exist!");
        setCouponCode("");
      }
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Coupon code doesn't exist!"
      );
      setCouponCode("");
    }
  };

  const paymentSubmit = () => {
    if (
      !fullName.trim() ||
      !email.trim() ||
      !phoneNumber ||
      !address1.trim() ||
      !zipCode ||
      !country ||
      !city
    ) {
      toast.error("Please fill in all required shipping address fields!");
      return;
    }

    const shippingAddress = {
      fullName: fullName.trim(),
      email: email.trim(),
      phoneNumber,
      address1: address1.trim(),
      address2: address2.trim(),
      zipCode,
      country,
      city,
    };

    const orderData = {
      cart: cart || [],
      totalPrice,
      subTotalPrice,
      shipping,
      discountPrice: discountPercentage || 0,
      shippingAddress,
      user,
    };

    localStorage.setItem("latestOrder", JSON.stringify(orderData));
    navigate("/payment", { state: orderData });
  };

  const inputClass =
    "w-full h-10 px-3 rounded-md border border-gray-300 bg-white text-sm text-gray-800 outline-none focus:border-[#f63b60] focus:ring-2 focus:ring-pink-100 transition";
  const labelClass = "block text-sm font-medium text-gray-700 pb-1.5";

  const savedAddresses = user?.addresses || [];

  return (
    <div className="w-full bg-[#f6f6f5] min-h-[75vh] pb-12">
      <CheckoutSteps active={1} />

      <div className="w-full flex flex-col items-center py-6 sm:py-8 px-4">
        <div className="w-full max-w-6xl flex flex-col lg:flex-row gap-6 items-start">
          {/* Left: Shipping Info Form */}
          <div className="w-full lg:w-[65%] bg-white rounded-md p-5 sm:p-7 shadow-sm border border-gray-100">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-5">
              Shipping Address
            </h2>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                paymentSubmit();
              }}
              className="space-y-4"
            >
              {/* Full Name & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Phone Number & Zip Code */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter phone number"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Zip Code</label>
                  <input
                    type="text"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="Enter zip code"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Country & City */}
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

              {/* Address1 & Address2 */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Address1</label>
                  <input
                    type="text"
                    required
                    value={address1}
                    onChange={(e) => setAddress1(e.target.value)}
                    placeholder="House / Street address"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Address2</label>
                  <input
                    type="text"
                    value={address2}
                    onChange={(e) => setAddress2(e.target.value)}
                    placeholder="Apartment, suite, landmark (optional)"
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Saved Address Selector Button at End */}
              <div className="pt-3 border-t border-gray-100">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setShowSavedAddresses((prev) => !prev)}
                    className="text-sm sm:text-base font-medium text-gray-800 hover:text-[#f63b60] underline underline-offset-4 cursor-pointer transition"
                  >
                    {showSavedAddresses
                      ? "Hide saved addresses"
                      : "Choose From saved address"}
                  </button>

                  {savedAddresses.length > 0 && (
                    <button
                      type="button"
                      onClick={handleUseDefaultAddress}
                      className="px-4 py-1.5 rounded-md border border-[#f63b60] text-[#f63b60] text-xs sm:text-sm font-semibold hover:bg-[#f63b60] hover:text-white transition cursor-pointer"
                    >
                      Use Default Address
                    </button>
                  )}
                </div>

                {showSavedAddresses && (
                  <div className="mt-3 space-y-2.5">
                    {savedAddresses.length > 0 ? (
                      savedAddresses.map((addr, index) => {
                        const addrKey = addr._id || `${addr.address1}-${index}`;
                        const isSelected =
                          selectedAddressId === (addr._id || addr.address1);

                        return (
                          <label
                            key={addrKey}
                            onClick={() => applySavedAddress(addr)}
                            className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition ${
                              isSelected
                                ? "border-[#f63b60] bg-pink-50/50"
                                : "border-gray-200 hover:border-pink-300 bg-gray-50/50"
                            }`}
                          >
                            <input
                              type="radio"
                              name="savedAddress"
                              checked={isSelected}
                              onChange={() => applySavedAddress(addr)}
                              className="mt-1 accent-[#f63b60]"
                            />
                            <div className="flex-1 text-sm">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900 capitalize">
                                  {addr.addressType || "Saved Address"}
                                </span>
                                {addr.addressType?.toLowerCase() ===
                                  "default" && (
                                  <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-pink-100 text-[#f63b60]">
                                    Default
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-600 mt-0.5">
                                {addr.address1}
                                {addr.address2 ? `, ${addr.address2}` : ""}
                                {addr.city ? `, ${addr.city}` : ""}
                                {addr.zipCode ? ` - ${addr.zipCode}` : ""}
                                {addr.country ? `, ${addr.country}` : ""}
                              </p>
                            </div>
                          </label>
                        );
                      })
                    ) : (
                      <p className="text-sm text-gray-500 py-2">
                        No saved addresses found in your profile.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </form>
          </div>

          {/* Right: Order Summary / Cart Data */}
          <div className="w-full lg:w-[35%] bg-white rounded-md p-5 sm:p-7 shadow-sm border border-gray-100">
            <div className="flex justify-between items-center pb-3">
              <span className="text-base text-gray-500">subtotal:</span>
              <span className="text-lg font-semibold text-gray-900">
                ${subTotalPrice.toFixed(2)}
              </span>
            </div>

            <div className="flex justify-between items-center pb-3">
              <span className="text-base text-gray-500">shipping:</span>
              <span className="text-lg font-semibold text-gray-900">
                {shipping > 0 ? `$${shipping.toFixed(2)}` : "-"}
              </span>
            </div>

            <div className="flex justify-between items-center border-b border-gray-200 pb-4">
              <span className="text-base text-gray-500">Discount:</span>
              <span className="text-lg font-semibold text-gray-900">
                {discountPercentage > 0
                  ? `- $${Number(discountPercentage).toFixed(2)}`
                  : "-"}
              </span>
            </div>

            <div className="flex justify-end pt-4 pb-2">
              <span className="text-xl font-bold text-gray-900">
                ${totalPrice}
              </span>
            </div>

            <form onSubmit={handleCouponSubmit} className="mt-4 space-y-3">
              <input
                type="text"
                placeholder="Coupon code"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                className={inputClass}
              />
              <button
                type="submit"
                className="w-full h-10 border border-[#f63b60] text-center text-[#f63b60] font-semibold rounded-md hover:bg-[#f63b60] hover:text-white transition cursor-pointer"
              >
                Apply code
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Go to Payment Button */}
        <div className="w-full max-w-6xl flex justify-center lg:justify-start mt-8">
          <button
            type="button"
            onClick={paymentSubmit}
            className="w-full sm:w-64 h-11 bg-black hover:bg-gray-800 text-white font-semibold rounded-md shadow-sm transition cursor-pointer"
          >
            Go to Payment
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
