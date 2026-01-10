import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import { BASE_URL } from "../config";
export default function Payment() {
  const location = useLocation();
  const navigate = useNavigate();

  // Get plan info and additional data (works for Mobile & DTH)
  const { plan, subscriberId, operator, type: rechargeType } = location.state || {};

  const [mobile, setMobile] = useState("");
  const [method, setMethod] = useState("upi");
  const [loading, setLoading] = useState(false);

  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCVV, setCardCVV] = useState("");
  const [upiID, setUpiID] = useState("");
  const [bank, setBank] = useState("");
  const [bankUserID, setBankUserID] = useState("");

  // Safety check: redirect if plan is invalid
  useEffect(() => {
    if (!plan || !plan._id) {
      alert("Invalid plan. Redirecting...");
      navigate("/");
    }
  }, [plan, navigate]);

  if (!plan) return null;

const handlePay = async () => {
  // Validations (no change)
  if (rechargeType === "MOBILE" && !/^\d{10}$/.test(mobile)) {
    alert("Enter valid 10-digit mobile number");
    return;
  }
  if (method === "card") {
    if (!/^\d{16}$/.test(cardNumber)) return alert("Invalid card number");
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) return alert("Expiry MM/YY");
    if (!/^\d{3}$/.test(cardCVV)) return alert("Invalid CVV");
  }
  if (method === "upi" && (!upiID || !upiID.includes("@"))) {
    alert("Enter valid UPI ID");
    return;
  }
  if (method === "netbanking" && (!bank || !bankUserID)) {
    alert("Enter netbanking details");
    return;
  }

  const token = localStorage.getItem("token");
  if (!token) {
    alert("Login again");
    return;
  }

  setLoading(true);

  try {
    const payload = {
      plan: plan._id,                 // ✅ send MongoDB _id
      amount: plan.price,
      paymentMethod: method.toUpperCase(),
      type: rechargeType || "MOBILE",
      mobileNumber: rechargeType === "MOBILE" ? mobile : undefined,
      subscriberId: rechargeType === "DTH" ? subscriberId || mobile : undefined,
      operator: rechargeType === "DTH" ? operator || plan.operator : undefined,
      upiID: method === "upi" ? upiID : undefined,
      cardNumber: method === "card" ? cardNumber : undefined,
      cardExpiry: method === "card" ? cardExpiry : undefined,
      cardCVV: method === "card" ? cardCVV : undefined,
      bank: method === "netbanking" ? bank : undefined,
      bankUserID: method === "netbanking" ? bankUserID : undefined,
    };

    await axios.post(`${BASE_URL}/recharges`, payload, {
      headers: { Authorization: "Bearer " + token },
    });

    alert("✅ Recharge Successful");
    navigate("/recharge-history");
  } catch (err) {
    console.error("Recharge Error:", err.response?.data || err.message);
    alert("❌ Recharge failed. Check console.");
  } finally {
    setLoading(false);
  }
};


  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center relative"
      style={{ backgroundImage: 'url("https://picsum.photos/800/600")' }}
    >
      <div className="absolute inset-0 bg-black/60"></div>

      <div className="relative z-10 bg-black/70 backdrop-blur-md text-[#F2E6D8] p-8 rounded-2xl w-[380px] shadow-2xl">
        <h2 className="text-2xl font-bold mb-6 text-center">
          Complete Payment
        </h2>

        <input
          type="text"
          placeholder="Mobile Number"
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          className="w-full px-4 py-2 rounded mb-4 text-black"
        />

<p className="text-lg font-semibold mb-4">
  {plan.planName || plan.name || "Unknown Plan"} • ₹{plan.price}
</p>


        <div className="flex gap-2 mb-4">
          {["upi", "card", "netbanking"].map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`flex-1 py-2 rounded-lg font-semibold ${
                method === m
                  ? "bg-[#A6937C] text-black"
                  : "bg-white/10 text-[#F2E6D8]"
              }`}
            >
              {m.toUpperCase()}
            </button>
          ))}
        </div>

        {method === "upi" && (
          <input
            type="text"
            placeholder="UPI ID"
            value={upiID}
            onChange={(e) => setUpiID(e.target.value)}
            className="w-full px-4 py-2 rounded mb-3 text-black"
          />
        )}

        {method === "card" && (
          <>
            <input
              type="text"
              placeholder="Card Number"
              value={cardNumber}
              onChange={(e) => setCardNumber(e.target.value)}
              className="w-full px-4 py-2 rounded mb-2 text-black"
            />
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="MM/YY"
                value={cardExpiry}
                onChange={(e) => setCardExpiry(e.target.value)}
                className="flex-1 px-4 py-2 rounded text-black"
              />
              <input
                type="text"
                placeholder="CVV"
                value={cardCVV}
                onChange={(e) => setCardCVV(e.target.value)}
                className="flex-1 px-4 py-2 rounded text-black"
              />
            </div>
          </>
        )}

        {method === "netbanking" && (
          <>
            <select
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="w-full px-4 py-2 rounded mb-2 text-black"
            >
              <option value="">Select Bank</option>
              <option>HDFC</option>
              <option>ICICI</option>
              <option>SBI</option>
              <option>Axis</option>
            </select>
            <input
              type="text"
              placeholder="User ID"
              value={bankUserID}
              onChange={(e) => setBankUserID(e.target.value)}
              className="w-full px-4 py-2 rounded mb-3 text-black"
            />
          </>
        )}

        <button
          onClick={handlePay}
          disabled={loading}
          className="w-full py-3 rounded-lg bg-[#A6937C] text-black font-semibold"
        >
          {loading ? "Processing..." : `Pay ₹${plan.price}`}
        </button>

        <p className="text-xs text-center mt-3 opacity-70">
          Secure payment powered by RechaGo
        </p>
      </div>
    </div>
  );
}
