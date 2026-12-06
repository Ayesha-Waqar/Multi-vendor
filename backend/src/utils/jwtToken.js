// Create token and save in cookies
const sendToken = (user, statuscode, res) => {
  const token = user.getJwtToken();
  const isProd =
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.VERCEL || process.env.RAILWAY_ENVIRONMENT);

  const options = {
    expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
  };

  res.status(statuscode).cookie("token", token, options).json({
    success: true,
    user,
    token,
  });
};

module.exports = sendToken;
