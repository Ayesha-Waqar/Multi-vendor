import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import Header from "../components/Layout/Header";
import Footer from "../components/Layout/Footer";
import Payment from "../components/Payment/Payment";
import { server } from "../server";

const PaymentPage = () => {
  const [stripeApiKey, setStripeApiKey] = useState("");

  useEffect(() => {
    let active = true;
    axios
      .get(`${server}/payment/stripeapikey`)
      .then((res) => {
        if (active && res.data?.stripeApikey) {
          setStripeApiKey(res.data.stripeApikey);
        }
      })
      .catch(() => {
        // Stripe key optional until configured in backend/.env
      });
    return () => {
      active = false;
    };
  }, []);

  const stripePromise = useMemo(
    () => (stripeApiKey ? loadStripe(stripeApiKey) : null),
    [stripeApiKey]
  );

  return (
    <div>
      <Header />
      {stripePromise ? (
        <Elements stripe={stripePromise}>
          <Payment stripeConfigured />
        </Elements>
      ) : (
        <Payment stripeConfigured={false} />
      )}
      <Footer />
    </div>
  );
};

export default PaymentPage;
