import React, { useEffect, useState } from "react";
import axios from "axios";
import { getAdminAuthHeaders } from "../utils/adminAuth";

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/customers/orders`, {
          headers: getAdminAuthHeaders(),
        });
        setOrders(response.data || []);
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    };

    fetchOrders();
  }, []);

  return (
    <div className="p-4">
      <h2 className="mb-4">Orders</h2>
      <div className="table-responsive bg-white rounded-3 p-3">
        <table className="table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Email</th>
              <th>Total</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Invoice</th>
            </tr>
          </thead>
          <tbody>
            {orders.length > 0 ? (
              orders.map((order) => (
                <tr key={order._id}>
                  <td>{order.invoiceNumber || "-"}</td>
                  <td>{`${order.firstName || ""} ${order.lastName || ""}`.trim() || "-"}</td>
                  <td>{order.email}</td>
                  <td>{`Rs ${order.total}`}</td>
                  <td>{order.status}</td>
                  <td>{order.razorpayPaymentId || "-"}</td>
                  <td>
                    {order.invoiceUrl ? (
                      <a href={order.invoiceUrl} target="_blank" rel="noreferrer">
                        View Invoice
                      </a>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7">No orders found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
