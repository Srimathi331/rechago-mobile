import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import {BASE_URL} from "../config";
export default function DTHPlans() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!state?.operatorId) return;

    axios
      .get(`${BASE_URL}/dth-plans?operator=${state.operatorId}`)
      .then((res) => {
        setPlans(res.data || []);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        alert("Failed to load plans");
        setLoading(false);
      });
  }, [state?.operatorId]);

  return (
    <div className="min-h-screen bg-[#F2E6D8] p-6 pt-24">
      <h2 className="text-2xl font-bold mb-4">{state.operatorName} Plans</h2>

      {loading ? (
        <p className="text-center text-gray-500 mt-10">Loading plans...</p>
      ) : plans.length > 0 ? (
        plans.map((plan) => (
          <div
            key={plan._id}
            className="bg-white p-4 mb-3 rounded shadow flex justify-between items-center"
          >
            <div>
              <p className="font-semibold">{plan.planName}</p>
              <p className="text-sm text-gray-600">{plan.validity}</p>
            </div>

            <button
              onClick={() =>
                navigate("/payment", {
                  state: {
                    plan,
                    subscriberId: state.subscriberId,
                    operatorId: state.operatorId,
                    operatorName: state.operatorName,
                    type: "DTH",
                  },
                })
              }
              className="bg-[#A6937C] text-white px-4 py-2 rounded"
            >
              ₹{plan.price}
            </button>
          </div>
        ))
      ) : (
        <p className="text-center text-gray-500 mt-10">
          No plans available for {state.operatorName}.
        </p>
      )}
    </div>
  );
}
