import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useLocation } from "react-router-dom";

const PaymentSuccess = () => {
  const { state, search } = useLocation();
  const [payment, setPayment] = useState(state?.paymentResult || null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (payment) {
      return;
    }

    const params = new URLSearchParams(search);
    const orderId = params.get("order");
    const paymentId = params.get("payment");

    if (!orderId || !paymentId) {
      return;
    }

    const loadPayment = async () => {
      try {
        setLoading(true);
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/payments/order/${orderId}?paymentId=${encodeURIComponent(paymentId)}`
        );
        setPayment(response.data);
      } catch (fetchError) {
        setError(fetchError.response?.data?.message || "Unable to load payment details");
      } finally {
        setLoading(false);
      }
    };

    loadPayment();
  }, [payment, search]);

  return (
    <div className="container-section p-5">
      <div className="mx-auto bg-white border rounded-4 p-4 p-md-5" style={{ maxWidth: "760px" }}>
        <h1 className="text-success">Payment Successful</h1>
        <p>Your order has been placed successfully.</p>

        {payment ? (
          <div className="mt-4">
            <p className="m-0"><strong>Order ID:</strong> {payment.orderId}</p>
            <p className="m-0"><strong>Payment ID:</strong> {payment.paymentId}</p>
            <p className="m-0">
              <strong>Email Status:</strong> {payment.emailSent ? "Invoice sent to customer email" : "Invoice email not sent"}
            </p>
            {payment.invoiceUrl ? (
              <div className="mt-3">
                <a href={payment.invoiceUrl} target="_blank" rel="noreferrer" className="btn btn-outline-dark">
                  Download Invoice
                </a>
              </div>
            ) : null}
          </div>
        ) : loading ? (
          <p className="text-secondary">Loading payment details...</p>
        ) : (
          <p className="text-secondary">{error || "Payment details are not available in this session."}</p>
        )}

        <div className="mt-4 d-flex gap-3 flex-wrap">
          <Link to="/" className="btn btn-dark">Continue Shopping</Link>
          <Link to="/shop" className="btn btn-outline-dark">Browse Collection</Link>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
