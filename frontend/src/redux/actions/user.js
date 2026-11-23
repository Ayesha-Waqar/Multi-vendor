import axios from "axios";
import { server } from "../../server";
import toast from "react-hot-toast";

//==============load user==========
export const loadUser = () => async (dispatch) => {
  try {
    dispatch({
      type: "LoadUserRequest",
    });
    const { data } = await axios.get(`${server}/user/get-user`, {
      withCredentials: true,
    });
    dispatch({
      type: "LoadUserSuccess",
      payload: data.user,
    });
  } catch (err) {
    dispatch({
      type: "LoadUserFail",
      payload: err.response?.data?.message || err.message,
    });
  }
};

//==============load seller==========
export const loadSeller = () => async (dispatch) => {
  try {
    dispatch({
      type: "LoadSellerRequest",
    });
    const { data } = await axios.get(`${server}/shop/get-seller`, {
      withCredentials: true,
    });
    dispatch({
      type: "LoadSellerSuccess",
      payload: data.seller,
    });
  } catch (err) {
    dispatch({
      type: "LoadSellerFail",
      payload: err.response?.data?.message || err.message,
    });
  }
};

//========update user (info + avatar) ==========
export const updateUser =
  ({ email, name, password, phoneNumber, phone, avatar }) =>
    async (dispatch) => {
      try {
        dispatch({
          type: "UpdateUserRequest",
        });

        const { data } = await axios.post(
          `${server}/user/update-user`,
          {
            email,
            name,
            password,
            phoneNumber: phoneNumber || phone,
            avatar,
          },
          { withCredentials: true }
        );

        dispatch({
          type: "UpdateUserSuccess",
          payload: data.user,
        });

        toast.success(data.message || "Profile updated successfully!");
        return data;
      } catch (err) {
        const errorMsg =
          err.response?.data?.message || err.message || "Failed to update profile";
        console.error("Error in updating user: ", err);

        dispatch({
          type: "UpdateUserFail",
          payload: errorMsg,
        });

        toast.error(errorMsg);
        throw err;
      }
    };

//========update user avatar only ==========
export const updateUserAvatar = (avatar) => async (dispatch) => {
  try {
    dispatch({
      type: "UpdateUserRequest",
    });

    const { data } = await axios.put(
      `${server}/user/update-avatar`,
      { avatar },
      { withCredentials: true }
    );

    dispatch({
      type: "UpdateUserSuccess",
      payload: data.user,
    });

    toast.success("Avatar updated successfully!");
    return data;
  } catch (err) {
    const errorMsg =
      err.response?.data?.message || err.message || "Failed to update avatar";
    console.error("Error in updating avatar: ", err);

    dispatch({
      type: "UpdateUserFail",
      payload: errorMsg,
    });

    toast.error(errorMsg);
    throw err;
  }
};


//========update user address ==========
export const updateUserAddress = (addressData) => async (dispatch) => {
    try {
      dispatch({
        type: "UpdateUserAddressRequest",
      });

      const { data } = await axios.put(
        `${server}/user/update-user-addresses`,
        addressData,
        { withCredentials: true }
      );

      dispatch({
        type: "UpdateUserAddressSuccess",
        payload: data.user,
      });

      toast.success("Address updated successfully!");
      return data;
    } catch (err) {
      const errorMsg =
        err.response?.data?.message || err.message || "Failed to update address";
      console.error("Error in updating address: ", err);

      dispatch({
        type: "UpdateUserAddressFail",
        payload: errorMsg,
      });

      toast.error(errorMsg);
      throw err;
    }
  };

//========delete user address ==========
export const deleteUserAddress = (addressId) => async (dispatch) => {
  try {
    dispatch({
      type: "DeleteUserAddressRequest",
    });

    const { data } = await axios.delete(
      `${server}/user/delete-user-address/${addressId}`,
      { withCredentials: true }
    );

    dispatch({
      type: "DeleteUserAddressSuccess",
      payload: data.user,
    });

    toast.success(data.message || "Address deleted successfully!");
    return data;
  } catch (err) {
    const errorMsg =
      err.response?.data?.message || err.message || "Failed to delete address";
    console.error("Error in deleting address: ", err);

    dispatch({
      type: "DeleteUserAddressFail",
      payload: errorMsg,
    });

    toast.error(errorMsg);
    throw err;
  }
};
