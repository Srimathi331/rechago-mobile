import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../config";
export default function RechargeHistory() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          alert("Please login again");
          navigate("/login");
          return;
        }

        const res = await axios.get(
          `${BASE_URL}/recharges/my`,
          {
            headers: { Authorization: "Bearer " + token },
          }
        );

        // Sort newest first
        setHistory(
          res.data.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          )
        );
      } catch (err) {
        console.error(err);
        alert("Failed to load recharge history");
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [navigate]);

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center text-white text-lg font-semibold">
        Loading Recharge History...
      </div>
    );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1f1f1f] to-[#000] p-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-[#F2E6D8]">
            Recharge History
          </h2>

          <button
            onClick={() => navigate("/plans")}
            className="px-4 py-2 rounded-lg bg-[#A6937C] text-black font-semibold hover:opacity-90"
          >
            Back to Plans
          </button>
        </div>

        {/* Empty */}
        {history.length === 0 ? (
          <div className="text-center text-gray-400 mt-20">
            No recharges found
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div
                key={item._id}
                className="bg-[#121212] border border-white/10 rounded-xl p-5 hover:border-[#A6937C] transition"
              >
                {/* Top row */}
                <div className="flex justify-between items-center mb-3">
                  <p className="text-lg font-semibold text-[#F2E6D8]">
                    {item.plan ? item.plan.planName : "Unknown Plan"}
                  </p>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      item.status === "success"
                        ? "bg-green-500/20 text-green-400"
                        : "bg-red-500/20 text-red-400"
                    }`}
                  >
                    {item.status.toUpperCase()}
                  </span>
                </div>

                {/* Details grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-gray-400">Mobile / Subscriber</p>
                    <p className="text-white">
                      {item.type === "DTH"
                        ? `${item.operator} • ${item.subscriberId}`
                        : item.mobileNumber}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-400">Amount</p>
                    <p className="text-white">₹{item.amount}</p>
                  </div>

                  <div>
                    <p className="text-gray-400">Payment</p>
                    <p className="text-white">{item.paymentMethod}</p>
                  </div>

                  <div>
                    <p className="text-gray-400">Date</p>
                    <p className="text-white">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Transaction ID */}
                <div className="mt-3 text-xs text-gray-500">
                  Transaction ID: {item.transactionId}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
