import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../config";
export default function DTHRecharge() {
  const [subscriberId, setSubscriberId] = useState("");
  const [operator, setOperator] = useState(""); // selected operator id
  const [operators, setOperators] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Fetch DTH operators
  useEffect(() => {
    const fetchOperators = async () => {
      try {
        const res = await axios.get(`${BASE_URL}/operators?type=DTH`);
        setOperators(res.data || []);
        setLoading(false);
      } catch (err) {
        console.error(err);
        alert("Failed to load DTH operators");
        setLoading(false);
      }
    };
    fetchOperators();
  }, []);

  const handleProceed = () => {
    if (!operator) {
      alert("Please select an operator");
      return;
    }

    if (subscriberId.length < 6) {
      alert("Subscriber ID must be at least 6 characters");
      return;
    }

    // Find selected operator
    const selectedOperator = operators.find(
      (op) => String(op.id) === String(operator)
    );

    if (!selectedOperator) {
      alert("Please select a valid operator");
      return;
    }

    navigate("/dth-plans", {
      state: {
        type: "DTH",
        operatorId: selectedOperator.id,      // for API fetch
        operatorName: selectedOperator.name,  // for display
        subscriberId,
      },
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black text-white">
      <div className="bg-white/10 p-6 rounded-xl w-[360px]">
        <h2 className="text-2xl font-bold mb-4 text-center">DTH Recharge</h2>

        {loading ? (
          <p className="text-center text-white">Loading operators...</p>
        ) : (
          <>
            <select
              className="w-full p-2 mb-4 text-black"
              value={operator}
              onChange={(e) => setOperator(e.target.value)}
            >
              <option value="">Select Operator</option>
              {operators.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.name}
                </option>
              ))}
            </select>

            <input
              className="w-full p-2 mb-4 text-black"
              placeholder="Subscriber ID"
              value={subscriberId}
              onChange={(e) => setSubscriberId(e.target.value)}
            />

            <button
              onClick={handleProceed}
              disabled={operators.length === 0}
              className="w-full bg-[#A6937C] text-black py-2 rounded font-semibold disabled:opacity-50"
            >
              Proceed to Plans
            </button>
          </>
        )}
      </div>
    </div>
  );
}
