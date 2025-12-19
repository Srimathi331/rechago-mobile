import { useEffect, useState, useRef } from "react";
import {
  FaBars,
  FaTimes,
  FaClipboardList,
  FaMoneyBillWave,
  FaSignal,
  FaStar,
  FaEdit,
  FaTrash,
  FaSun,
  FaMoon,
} from "react-icons/fa";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";
import CountUp from "react-countup";

import API from "../api/axios";
import Loader from "../components/Loader";

ChartJS.register(CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend);

const colors = {
  primary: "#A68263",
  secondary: "#D9BEA7",
  light: "#F2E3D5",
  accent: "#A66038",
  dark: "#591202",
};

export default function AdminDashboard() {
  const [sidebar, setSidebar] = useState(true);
  const [plans, setPlans] = useState([]);
  const [recharges, setRecharges] = useState([]);
  const [modal, setModal] = useState(false);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const [form, setForm] = useState({
    name: "",
    price: "",
    validity: "",
    description: "",
  });

  const modalRef = useRef(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: planData } = await API.get("/plans");
      const { data: rechargeData } = await API.get("/recharges"); // make sure backend populates plan
      setPlans(planData);
      setRecharges(rechargeData);
      setLoading(false);
    } catch (err) {
      setLoading(false);
      console.error(err);
      alert(err.response?.data?.message || err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const revenue = recharges.reduce((sum, r) => sum + r.amount, 0);

  const chartData = {
    labels: recharges.map((r) => new Date(r.createdAt).toLocaleDateString()),
    datasets: [
      {
        label: "Revenue",
        data: recharges.map((r) => r.amount),
        borderColor: colors.accent,
        backgroundColor: "rgba(166, 96, 56, 0.1)",
        tension: 0.3,
      },
    ],
  };

  const savePlan = async () => {
    if (!form.name || !form.price || !form.validity || !form.description) {
      alert("All fields are required");
      return;
    }

    try {
      const payload = {
        planName: form.name,
        price: Number(form.price),
        validity: Number(form.validity), // ✅ Number type
        description: form.description,
      };

      if (editId) {
        await API.put(`/plans/${editId}`, payload);
      } else {
        await API.post("/plans", payload);
      }

      setModal(false);
      setEditId(null);
      setForm({ name: "", price: "", validity: "", description: "" });
      loadData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message);
    }
  };

  const deletePlan = async (id) => {
    if (!window.confirm("Delete this plan?")) return;
    try {
      await API.delete(`/plans/${id}`);
      loadData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || err.message);
    }
  };

  // Drag handlers
  const handleMouseDown = (e) => {
    setIsDragging(true);
    const rect = modalRef.current.getBoundingClientRect();
    setDragOffset({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    modalRef.current.style.left = `${e.clientX - dragOffset.x}px`;
    modalRef.current.style.top = `${e.clientY - dragOffset.y}px`;
  };

  const handleMouseUp = () => setIsDragging(false);

  const sidebarBg = darkMode ? "rgba(25,25,25,0.85)" : "rgba(166,128,99,0.85)";
  const mainBg = darkMode ? "#1e1e1e" : "rgba(242, 227, 213, 0.85)";
  const textColor = darkMode ? "text-gray-100" : "text-[#591202]";

  return (
    <>
      {/* BACKGROUND IMAGE */}
      <img
        src="https://images.unsplash.com/photo-1731039917703-ece6578ed15e?w=1000&auto=format&fit=crop&q=60&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjB8fG1vYmlsZSUyMHJlY2hhcmdlJTIwcGxhbnMlMjBwYWdlJTIwZ3JleSUyMGNvbG9yJTIwYmFja2dyb3VuZHxlbnwwfHwwfHx8MA%3D%3D"
        alt="bg"
        className="fixed inset-0 w-full h-full object-cover z-0"
      />

      <div className={`flex min-h-screen relative z-10`}>
        {/* SIDEBAR */}
        <aside
          className={`p-4 transition-all duration-300 shadow-xl ${sidebar ? "w-64" : "w-16"} z-10`}
          style={{ background: sidebarBg, backdropFilter: "blur(12px)" }}
        >
          <button
            onClick={() => setSidebar(!sidebar)}
            className="text-white text-2xl mb-6 p-2 rounded hover:bg-[#591202]/70 transition"
          >
            {sidebar ? <FaTimes /> : <FaBars />}
          </button>

          {sidebar && (
            <>
              <h2 className={`mt-6 font-bold text-lg tracking-wider ${textColor}`}>ADMIN PANEL</h2>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`mt-6 px-2 py-1 rounded transition flex items-center gap-2 ${
                  darkMode ? "bg-gray-700 text-gray-200" : "bg-[#D9BEA7] text-[#591202]"
                }`}
              >
                {darkMode ? <FaSun /> : <FaMoon />}
                {darkMode ? "Light Mode" : "Dark Mode"}
              </button>
            </>
          )}
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 p-6" style={{ background: mainBg }}>
          <h1 className={`text-3xl font-bold mb-6 ${textColor}`}>Admin Dashboard</h1>

          {loading ? (
            <Loader />
          ) : (
            <>
              {/* STATS */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <StatCard title="Plans" value={plans.length} icon={<FaClipboardList />} darkMode={darkMode} />
                <StatCard title="Recharges" value={recharges.length} icon={<FaSignal />} darkMode={darkMode} />
                <StatCard title="Revenue" value={revenue} icon={<FaMoneyBillWave />} darkMode={darkMode} />
                <StatCard
                  title="Popular"
                  value={recharges[0]?.plan?.planName || "—"}
                  icon={<FaStar />}
                  darkMode={darkMode}
                />
              </div>

              {/* CHART */}
              <div className="bg-white p-4 rounded shadow mb-6">
                <Line data={chartData} />
              </div>

              {/* ADD PLAN BUTTON */}
              <button
                onClick={() => {
                  setEditId(null);
                  setForm({ name: "", price: "", validity: "", description: "" });
                  setModal(true);
                }}
                className={`px-5 py-2 mb-4 text-white rounded-lg shadow-lg hover:scale-105 transform transition-all duration-300`}
                style={{ backgroundColor: colors.accent }}
              >
                + Add Plan
              </button>

              {/* PLANS TABLE */}
              <div
                className={`overflow-x-auto rounded-xl shadow-lg border backdrop-blur-sm mb-6 ${
                  darkMode ? "bg-gray-700/50 border-gray-600" : "bg-[#F2E3D5]/60 border-[#D9BEA7]"
                }`}
              >
                <table className="min-w-full bg-transparent">
                  <thead className={darkMode ? "bg-gray-600" : "bg-[#D9BEA7]"}>
                    <tr>
                      {["Plan", "Price", "Validity", "Actions"].map((th) => (
                        <th
                          key={th}
                          className={`py-3 px-4 text-left uppercase tracking-wide ${
                            darkMode ? "text-gray-100" : "text-[#591202]"
                          }`}
                        >
                          {th}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {plans.map((p, idx) => (
                      <tr
                        key={p._id}
                        className={`${
                          idx % 2 === 0
                            ? darkMode
                              ? "bg-gray-600/50 hover:bg-gray-500/50"
                              : "bg-[#F2E3D5]/70 hover:bg-[#A66038]/50"
                            : darkMode
                            ? "bg-gray-700/50 hover:bg-gray-600/50"
                            : "bg-[#D9BEA7]/70 hover:bg-[#A66038]/50"
                        } transition`}
                      >
                        <td className={`py-2 px-4 font-medium ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>
                          {p.planName}
                        </td>
                        <td className={`py-2 px-4 ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>₹{p.price}</td>
                        <td className={`py-2 px-4 ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>
                          {p.validity} days
                        </td>
                        <td className="py-2 px-4 flex gap-3">
                          <FaEdit
                            className={`cursor-pointer hover:text-yellow-400 transition ${
                              darkMode ? "text-gray-200" : "text-[#A66038]"
                            }`}
                            onClick={() => {
                              setEditId(p._id);
                              setForm({
                                name: p.planName || "",
                                price: p.price || "",
                                validity: p.validity || "",
                                description: p.description || "",
                              });
                              setModal(true);
                            }}
                          />
                          <FaTrash
                            className={`cursor-pointer hover:text-red-500 transition ${
                              darkMode ? "text-gray-200" : "text-[#A66038]"
                            }`}
                            onClick={() => deletePlan(p._id)}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* RECHARGES TABLE */}
              <div
                className={`overflow-x-auto rounded-xl shadow-lg border backdrop-blur-sm ${
                  darkMode ? "bg-gray-700/50 border-gray-600" : "bg-[#F2E3D5]/60 border-[#D9BEA7]"
                }`}
              >
                <h2 className={`text-lg font-bold px-4 py-2 ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>
                  Recharges
                </h2>
                <table className="min-w-full bg-transparent">
                  <thead className={darkMode ? "bg-gray-600" : "bg-[#D9BEA7]"}>
                    <tr>
                      {["Plan Name", "Validity", "Amount", "Date"].map((th) => (
                        <th
                          key={th}
                          className={`py-3 px-4 text-left uppercase tracking-wide ${
                            darkMode ? "text-gray-100" : "text-[#591202]"
                          }`}
                        >
                          {th}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {recharges.map((r, idx) => (
                      <tr
                        key={r._id}
                        className={`${
                          idx % 2 === 0
                            ? darkMode
                              ? "bg-gray-600/50 hover:bg-gray-500/50"
                              : "bg-[#F2E3D5]/70 hover:bg-[#A66038]/50"
                            : darkMode
                            ? "bg-gray-700/50 hover:bg-gray-600/50"
                            : "bg-[#D9BEA7]/70 hover:bg-[#A66038]/50"
                        } transition`}
                      >
                        <td className={`py-2 px-4 ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>
                          {r.plan?.planName || "—"}
                        </td>
                        <td className={`py-2 px-4 ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>
                          {r.plan?.validity ? `${r.plan.validity} days` : "—"}
                        </td>
                        <td className={`py-2 px-4 ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>
                          ₹{r.amount}
                        </td>
                        <td className={`py-2 px-4 ${darkMode ? "text-gray-100" : "text-[#591202]"}`}>
                          {new Date(r.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>

      {/* DRAGGABLE MODAL */}
      {modal && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 backdrop-blur-sm flex justify-center items-center z-50 transition-opacity duration-300"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          <div
            ref={modalRef}
            className={`p-6 rounded-2xl w-96 shadow-2xl absolute cursor-move border backdrop-blur-md transition-colors duration-500 ${
              darkMode
                ? "bg-gray-700/60 border-gray-600 text-gray-100"
                : "bg-[#F2E3D5]/80 border-[#A66038] text-[#591202]"
            }`}
            style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
            onMouseDown={handleMouseDown}
          >
            <h2 className="font-bold mb-4 text-xl">{editId ? "Edit Plan" : "Add Plan"}</h2>

            {["name", "price", "validity", "description"].map((f) => (
              <input
                key={f}
                type={f === "price" || f === "validity" ? "number" : "text"} // ✅ number type
                placeholder={f === "validity" ? "Validity (days)" : f}
                value={form[f] || ""}
                onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                className={`w-full border p-2 mb-3 rounded-lg focus:outline-none focus:ring-2 transition ${
                  darkMode
                    ? "border-gray-600 focus:ring-gray-400 bg-gray-800 text-gray-100"
                    : "border-[#A66038] focus:ring-[#A66038] bg-white text-[#591202]"
                }`}
              />
            ))}

            <div className="flex justify-end gap-2 mt-2">
              <button
                className={`px-4 py-2 border rounded-lg hover:opacity-80 transition ${
                  darkMode ? "border-gray-400" : ""
                }`}
                onClick={() => setModal(false)}
              >
                Cancel
              </button>
              <button
                onClick={savePlan}
                className={`px-4 py-2 text-white rounded-lg shadow hover:opacity-90 transition transform hover:scale-105`}
                style={{ backgroundColor: colors.accent }}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// STAT CARD COMPONENT
function StatCard({ title, value, icon, darkMode }) {
  return (
    <div
      className={`p-4 rounded-xl shadow-lg flex justify-between items-center hover:scale-105 transform transition-all duration-300 backdrop-blur-sm ${
        darkMode ? "bg-gray-700/60 text-gray-100" : "bg-[#D9BEA7]/60 text-[#591202]"
      }`}
    >
      <div>
        <p className="text-sm uppercase tracking-wide">{title}</p>
        <h2 className="text-2xl font-bold">
          <CountUp end={value} duration={1.5} />
        </h2>
      </div>
      <div className="text-3xl">{icon}</div>
    </div>
  );
}
