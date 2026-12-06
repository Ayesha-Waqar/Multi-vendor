// Create seller token and save in cookies
const sendShopToken = (seller, statuscode, res) => {
  const token = seller.getJwtToken();
  const isProd =
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.VERCEL || process.env.RAILWAY_ENVIRONMENT);

  const options = {
    expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
  };

  res.status(statuscode).cookie("seller_token", token, options).json({
    success: true,
    seller,
    token,
  });
};

module.exports = sendShopToken;
