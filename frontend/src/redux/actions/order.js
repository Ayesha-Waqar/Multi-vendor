import axios from "axios";
import { server } from "../../server";

// get all orders of a user 
export const getUserOrders = (id) => async (dispatch) => {
    try {
        dispatch({ type: "GetUserOrderRequest" })

        const { data } = await axios.get(
        `${server}/order/get-all-orders/${id}`,
        { withCredentials: true }
      );

        dispatch({
            type: "GetUserOrderSuccess",
            success : true , 
            payload: data.orders,
        })
    }
    catch (err) {
        dispatch({
            type: "GetUserOrderFail",
            payload: err.response?.data?.message || err.message,
        })
    }
}