const express = require("express");
const userRouter = express.Router();

const User = require("../model/userModel");
const PendingUser = require("../model/pendingUserModel");

const ErrorHandler = require("../utils/ErrorHandler");
const sendMail = require("../utils/sendMail");
const sendToken = require("../utils/jwtToken");
const catchAsyncErrors = require("../middlewares/catchAsyncError")

const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { cloudinary } = require("../config/cloudinary");
const userModel = require("../model/userModel");
const { isAuthenticated } = require("../middlewares/auth")

// ================= REGISTER =================

userRouter.post("/create-user", async (req, res, next) => {
  // console.log("Create user route hit");
  // console.log(req.body);
  try {
    const { name, email, password, avatar } = req.body;

    if (!name || !email || !password || !avatar) {
      return next(new ErrorHandler("Please fill all fields", 400));
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
      return next(new ErrorHandler("User already exists", 400));
    }

    await PendingUser.deleteOne({ email });



    const pendingUser = await PendingUser.create({
      name,
      email,
      password: password,
      avatar,
    });

    const activationToken = jwt.sign(
      {
        id: pendingUser._id,
      },
      process.env.ACTIVATION_SECRET,
      {
        expiresIn: "5m",
      }
    );

    pendingUser.activationToken = activationToken;
    await pendingUser.save();

    const activationUrl =
      `${process.env.FRONTEND_URL}/user-activation/${activationToken}`;
    // console.log(activationUrl)

    await sendMail({
      email,
      subject: "Activate Your Account",
      text: `Click the link below to activate your account.

${activationUrl}`,
    });

    res.status(201).json({
      success: true,
      message: "Please check your email to activate your account.",
    });

  } catch (error) {
    console.error(error.stack);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// ================= ACTIVATE ACCOUNT =================

userRouter.post("/user-activation/:token", async (req, res, next) => {
  // console.log("🔥 USER ACTIVATION ROUTE HIT");
  try {
    const { token } = req.params;
    // console.log("Received token:", token);

    // Verify JWT
    const decoded = jwt.verify(token, process.env.ACTIVATION_SECRET);
    // console.log("decoded" , decoded)

    // Find pending user
    const pendingUser = await PendingUser.findById(decoded.id);
    // console.log(pendingUser)


    if (!pendingUser) {
      return next(new ErrorHandler("Activation link is invalid or expired", 400));
    }

    // Check if user already exists
    const userExists = await User.findOne({ email: pendingUser.email });

    if (userExists) {
      await PendingUser.findByIdAndDelete(pendingUser._id);

      return next(new ErrorHandler("User already exists", 400));
    }

    // Upload avatar to Cloudinary
    const uploadedAvatar = await cloudinary.uploader.upload(
      pendingUser.avatar,
      {
        folder: "avatars",
      }
    );

    // Create real user
    const createdUser = await User.create({
      name: pendingUser.name,
      email: pendingUser.email,
      password: pendingUser.password,
      avatar: {
        public_id: uploadedAvatar.public_id,
        url: uploadedAvatar.secure_url,
      },
    });

    // Delete pending user
    await PendingUser.findByIdAndDelete(pendingUser._id);

    // Login user
    sendToken(createdUser, 201, res);

  } catch (error) {
    // console.log("ERROR BLOCK")
    // console.log(error);
    return next(new ErrorHandler(error.message, 500));
  }
});
// ================= TOKEN =================

// const createActivationToken = (user) => {
//   return jwt.sign(user, process.env.ACTIVATION_SECRET, {
//     expiresIn: "5m",
//   });
// };

// ================= LOGIN =================
userRouter.post(
  "/login-user",
  catchAsyncErrors(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new ErrorHandler("Enter complete credentials", 400));
    }

    const userExists = await User.findOne({ email }).select("+password");

    if (!userExists) {
      return next(new ErrorHandler("User does not exist", 400));
    }

    const isPassValid = await bcrypt.compare(
      password,
      userExists.password
    );

    if (!isPassValid) {
      return next(
        new ErrorHandler("Please provide correct information", 400)
      );
    }

    sendToken(userExists, 200, res);
  })
);

//======================LOAD USER=============
userRouter.get("/get-user", isAuthenticated, catchAsyncErrors(async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) {
      return next(new ErrorHandler("User doesnt exist", 400))
    }
    res.status(200).json({
      success: true,
      user,
      message: "Logging user"
    })
  }
  catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
}))


//======================LOGOUT USER=============
userRouter.get("/logout", isAuthenticated, catchAsyncErrors(async (req, res, next) => {
  try {
    res.clearCookie("token", null, {
      expires: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      sameSite: "lax",
      secure: false,
    })

    res.status(200).json({
      success: true,
      message: "Logged Out"
    })
  }
  catch (error) {
    return next(new ErrorHandler(error.message, 500));
  }
}))

// ===========================UPDATE USER ===========================
const updateUserDataHandler = catchAsyncErrors(async (req, res, next) => {
  try {
    const { name, email, phoneNumber, avatar } = req.body;

    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new ErrorHandler("User does not exist", 404));
    }

    if (name) user.name = name;

    // Handle phoneNumber safely
    if (phoneNumber !== undefined && phoneNumber !== null && phoneNumber !== "") {
      const parsedPhone = Number(String(phoneNumber).replace(/[^0-9]/g, ""));
      if (!isNaN(parsedPhone)) {
        user.phoneNumber = parsedPhone;
      }
    }

    // If email is changed, ensure it's not already in use by another user
    if (email && email !== user.email) {
      const isEmailExist = await User.findOne({ email });
      if (isEmailExist) {
        return next(new ErrorHandler("Email is already registered", 400));
      }
      user.email = email;
    }

    // Update avatar if provided (base64 string)
    if (avatar && avatar !== "" && !avatar.startsWith("http")) {
      // Delete old avatar from Cloudinary if it exists
      if (user.avatar && user.avatar.public_id) {
        try {
          await cloudinary.uploader.destroy(user.avatar.public_id);
        } catch (cloudErr) {
          console.error("Error deleting old avatar:", cloudErr);
        }
      }

      // Upload new avatar
      const myCloud = await cloudinary.uploader.upload(avatar, {
        folder: "avatars",
        width: 150,
        crop: "scale",
      });

      user.avatar = {
        public_id: myCloud.public_id,
        url: myCloud.secure_url,
      };
    }

    await user.save();

    // Don't leak hashed password
    user.password = undefined;

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error("Error updating user:", error);
    return next(new ErrorHandler(error.message, 500));
  }
});

userRouter.route("/update-user").post(isAuthenticated, updateUserDataHandler).put(isAuthenticated, updateUserDataHandler);

// ===========================UPDATE USER AVATAR ===========================
userRouter.put(
  "/update-avatar",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    try {
      const { avatar } = req.body;

      if (!avatar) {
        return next(new ErrorHandler("Please select an avatar image", 400));
      }

      const user = await User.findById(req.user.id);
      if (!user) {
        return next(new ErrorHandler("User does not exist", 404));
      }

      // Delete old avatar from Cloudinary
      if (user.avatar && user.avatar.public_id) {
        try {
          await cloudinary.uploader.destroy(user.avatar.public_id);
        } catch (cloudErr) {
          console.error("Error deleting old avatar:", cloudErr);
        }
      }

      // Upload new avatar
      const myCloud = await cloudinary.uploader.upload(avatar, {
        folder: "avatars",
        width: 150,
        crop: "scale",
      });

      user.avatar = {
        public_id: myCloud.public_id,
        url: myCloud.secure_url,
      };

      await user.save();

      res.status(200).json({
        success: true,
        message: "Avatar updated successfully",
        user,
      });
    } catch (error) {
      return next(new ErrorHandler(error.message, 500));
    }
  })
);

// ===========================UPDATE USER ADDRESS ===========================
userRouter.put(
  "/update-user-addresses",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {

    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new ErrorHandler("User does not exist", 404));
    }

    const {
      _id,
      country,
      city,
      zipCode,
      address1,
      address2,
      addressType
    } = req.body;

    // Check if address already exists by ID
    const existsAddress = user.addresses.find(
      (address) => address._id.toString() === _id
    );

    // Check duplicate address type
    const sameTypeAddress = user.addresses.find(
      (address) =>
        address.addressType === addressType &&
        address._id.toString() !== _id
    );

    if (sameTypeAddress) {
      return next(
        new ErrorHandler(
          `${addressType} address already exists`,
          400
        )
      );
    }
    // Update existing address
    if (existsAddress) {

      Object.assign(existsAddress, {
        country,
        city,
        zipCode,
        address1,
        address2,
        addressType
      })

    }
    // Add new address
    else {
      user.addresses.push({
        country,
        city,
        zipCode,
        address1,
        address2,
        addressType
      });
    }
    // console.log("Request Body:", req.body);

    // console.log("Addresses Before Save:", user.addresses);

    await user.save();

    // console.log("Addresses After Save:", user.addresses);

    res.status(200).json({
      success: true,
      message: existsAddress
        ? "Address updated successfully"
        : "Address added successfully",
      user
    });

  })
);

// ===========================DELETE USER ADDRESS ===========================
userRouter.delete(
  "/delete-user-address/:id",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {
    const user = await User.findById(req.user.id);

    if (!user) {
      return next(new ErrorHandler("User does not exist", 404));
    }

    const addressId = req.params.id;

    user.addresses = user.addresses.filter(
      (address) => address._id.toString() !== addressId
    );

    await user.save();

    res.status(200).json({
      success: true,
      message: "Address deleted successfully",
      user,
    });
  })
);

// ========update user password =========================
userRouter.put(
  "/update-user-password",
  isAuthenticated,
  catchAsyncErrors(async (req, res, next) => {

    // Find user and include password field
    const user = await User.findById(req.user.id).select("+password");

    if (!user) {
      return next(new ErrorHandler("User does not exist", 404));
    }

    const { oldPassword, newPassword } = req.body;

    // Check required fields
    if (!oldPassword || !newPassword) {
      return next(
        new ErrorHandler("Please provide old and new password", 400)
      );
    }

    // Check new password length
    if (newPassword.length < 8) {
      return next(
        new ErrorHandler("Password must be at least 8 characters", 400)
      );
    }

    // Compare old password
    const isPasswordMatched = await user.comparePassword(oldPassword);

    if (!isPasswordMatched) {
      return next(
        new ErrorHandler("Old password is incorrect", 400)
      );
    }

    // Update password
    user.password = newPassword;

    await user.save();

    res.status(200).json({
      success: true,
      message: "Password updated successfully",
    });

  })
);

// ================= FORGOT PASSWORD =================
userRouter.post(
  "/forgot-password",
  catchAsyncErrors(async (req, res, next) => {
    const { email } = req.body;
    if (!email) {
      return next(new ErrorHandler("Please enter your email", 400));
    }

    const user = await User.findOne({ email });
    if (!user) {
      return next(new ErrorHandler("No user found with this email", 404));
    }

    const resetToken = jwt.sign(
      { id: user._id },
      process.env.ACTIVATION_SECRET,
      { expiresIn: "15m" }
    );

    user.resetPasswordToken = resetToken;
    user.resetPasswordTime = Date.now() + 15 * 60 * 1000;
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    await sendMail({
      email: user.email,
      subject: "Reset Your Password",
      text: `Click the link below to reset your password (valid for 15 minutes):\n\n${resetUrl}`,
    });

    res.status(200).json({
      success: true,
      message: "Password reset link sent to your email.",
    });
  })
);

// ================= RESET PASSWORD =================
userRouter.put(
  "/reset-password/:token",
  catchAsyncErrors(async (req, res, next) => {
    const { token } = req.params;
    const { password, confirmPassword } = req.body;

    if (!password || !confirmPassword) {
      return next(new ErrorHandler("Please enter both password fields", 400));
    }
    if (password.length < 4) {
      return next(
        new ErrorHandler("Password must be at least 4 characters", 400)
      );
    }
    if (password !== confirmPassword) {
      return next(new ErrorHandler("Passwords do not match", 400));
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.ACTIVATION_SECRET);
    } catch {
      return next(new ErrorHandler("Reset link is invalid or expired", 400));
    }

    const user = await User.findOne({
      _id: decoded.id,
      resetPasswordToken: token,
      resetPasswordTime: { $gt: Date.now() },
    });

    if (!user) {
      return next(new ErrorHandler("Reset link is invalid or expired", 400));
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordTime = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password reset successfully! You can now log in.",
    });
  })
);

module.exports = userRouter;