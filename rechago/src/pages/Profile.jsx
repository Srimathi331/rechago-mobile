import { useEffect, useState } from "react";
import axios from "axios";

/* 🌈 GIVEN COLOR PALETTE ONLY */
const colors = {
  gold: "#F2C438",
  darkGold: "#D99A25",
  cream: "#F2E0C9",
  burntOrange: "#BF702A",
  brown: "#A68263",
};

export default function Profile() {
  const [user, setUser] = useState({
    name: "",
    email: "",
    mobile: "",
    avatar: "",
  });

  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({ ...user });
  const [avatarPreview, setAvatarPreview] = useState("");
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);

  /* ---------------- FETCH USER ---------------- */
  useEffect(() => {
    const fetchUser = async () => {
      try {
        setLoading(true);
        const res = await axios.get("http://localhost:5000/api/users/me", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        const data = res.data;
        const mappedUser = {
          name: data.username || "",
          email: data.email || "",
          mobile: data.phone || "",
          avatar: data.avatar
            ? `http://localhost:5000${data.avatar}`
            : "",
        };

        setUser(mappedUser);
        setFormData(mappedUser);
        setAvatarPreview(mappedUser.avatar);
      } catch (err) {
        setMessage("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, []);

  /* ---------------- VALIDATION ---------------- */
  const validateProfile = () => {
    const e = {};
    if (!formData.name.trim()) e.name = "Name required";
    if (!/\S+@\S+\.\S+/.test(formData.email))
      e.email = "Invalid email";
    if (!/^\d{10}$/.test(formData.mobile))
      e.mobile = "Mobile must be 10 digits";
    return e;
  };

  const validatePassword = () => {
    const e = {};
    if (!passwordData.currentPassword)
      e.currentPassword = "Required";
    if (passwordData.newPassword.length < 6)
      e.newPassword = "Minimum 6 characters";
    if (passwordData.newPassword !== passwordData.confirmPassword)
      e.confirmPassword = "Passwords do not match";
    return e;
  };

  /* ---------------- HANDLERS ---------------- */
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, avatar: file });
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async () => {
    const e = validateProfile();
    if (Object.keys(e).length) {
      setErrors(e);
      return;
    }

    try {
      setSaving(true);
      const payload = new FormData();
      payload.append("username", formData.name);
      payload.append("email", formData.email);
      payload.append("phone", formData.mobile);
      if (formData.avatar instanceof File)
        payload.append("avatar", formData.avatar);

      const res = await axios.put(
        "http://localhost:5000/api/users/me",
        payload,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );

      const updated = {
        name: res.data.username,
        email: res.data.email,
        mobile: res.data.phone,
        avatar: res.data.avatar
          ? `http://localhost:5000${res.data.avatar}`
          : "",
      };

      setUser(updated);
      setFormData(updated);
      setAvatarPreview(updated.avatar);
      setEditMode(false);
      setMessage("Profile updated successfully");
    } catch (err) {
      setMessage(err.response?.data?.error || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    const e = validatePassword();
    if (Object.keys(e).length) {
      setPasswordErrors(e);
      return;
    }

    try {
      setPasswordLoading(true);
      await axios.put(
        "http://localhost:5000/api/users/me/password",
        passwordData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        }
      );
      setPasswordMessage("Password updated successfully");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch {
      setPasswordMessage("Password update failed");
    } finally {
      setPasswordLoading(false);
    }
  };

  /* ---------------- SPINNER ---------------- */
  const Spinner = () => (
    <div className="flex justify-center">
      <div
        className="w-6 h-6 border-4 border-dashed rounded-full animate-spin"
        style={{
          borderColor: `${colors.burntOrange} transparent`,
        }}
      />
    </div>
  );

  /* ---------------- JSX ---------------- */
  return (
      <div
    className="relative min-h-screen w-full flex justify-center items-start p-6"
    style={{
      backgroundImage: `
        linear-gradient(
          rgba(0, 0, 0, 0.45),
          rgba(0, 0, 0, 0.45)
        ),
        url("https://media.istockphoto.com/id/1474963602/photo/digital-chatbot-a-i-robot-application-conversation-assistant-ai-artificial-intelligence.jpg?s=612x612&w=0&k=20&c=Y8asw_JBqhNA3bLH6z1PWHAF8cVqRSKIweTNKiw6UAA=")
      `,
      backgroundSize: "cover",
      backgroundPosition: "center",
      backgroundRepeat: "no-repeat",
    }}
  >
      {/* DARK OVERLAY */}
      <div
        className="absolute inset-0"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      />

      {/* PROFILE CARD */}
      <div
        className="relative z-10 w-full max-w-md p-8 rounded-2xl space-y-6"
        style={{
          backgroundColor: "rgba(242,224,201,0.95)",
          backdropFilter: "blur(8px)",
          boxShadow: "0 20px 40px rgba(0,0,0,0.3)",
        }}
      >
        <h2
          className="text-3xl font-bold text-center"
          style={{ color: colors.burntOrange }}
        >
          Profile
        </h2>

        {message && (
          <div
            className="p-2 text-center rounded font-semibold"
            style={{ backgroundColor: colors.gold }}
          >
            {message}
          </div>
        )}

        {loading ? (
          <Spinner />
        ) : (
          <>
            {/* AVATAR */}
            <div className="flex flex-col items-center">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt="avatar"
                  className="w-24 h-24 rounded-full object-cover border-4"
                  style={{ borderColor: colors.darkGold }}
                />
              ) : (
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center"
                  style={{
                    backgroundColor: colors.cream,
                    color: colors.brown,
                  }}
                >
                  No Avatar
                </div>
              )}
              {editMode && (
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="mt-2 text-sm"
                />
              )}
            </div>

            {/* FIELDS */}
            {["name", "email", "mobile"].map((f) => (
              <div key={f}>
                <label
                  className="block text-sm font-semibold mb-1"
                  style={{ color: colors.brown }}
                >
                  {f.toUpperCase()}
                </label>
                <input
                  name={f}
                  value={formData[f]}
                  disabled={!editMode}
                  onChange={handleChange}
                  className="w-full px-3 py-2 rounded-lg outline-none"
                  style={{
                    backgroundColor: editMode ? "#fff" : colors.cream,
                    border: `1px solid ${colors.darkGold}`,
                  }}
                />
                {errors[f] && (
                  <p className="text-red-600 text-xs">{errors[f]}</p>
                )}
              </div>
            ))}

            {/* BUTTONS */}
            <div className="flex justify-center gap-3">
              {editMode ? (
                <>
                  <button
                    onClick={handleSave}
                    className="px-5 py-2 rounded-lg font-semibold"
                    style={{
                      backgroundColor: colors.burntOrange,
                      color: "#fff",
                    }}
                  >
                    {saving ? <Spinner /> : "Save"}
                  </button>
                  <button
                    onClick={() => {
                      setEditMode(false);
                      setFormData(user);
                      setAvatarPreview(user.avatar);
                    }}
                    className="px-5 py-2 rounded-lg"
                    style={{ backgroundColor: colors.darkGold }}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-6 py-2 rounded-lg font-semibold"
                  style={{
                    backgroundColor: colors.burntOrange,
                    color: "#fff",
                  }}
                >
                  Edit Profile
                </button>
              )}
            </div>

            {/* PASSWORD */}
            <div className="border-t pt-4">
              <h3
                className="text-xl font-bold text-center mb-3"
                style={{ color: colors.burntOrange }}
              >
                Change Password
              </h3>

              {["currentPassword", "newPassword", "confirmPassword"].map(
                (f) => (
                  <input
                    key={f}
                    type="password"
                    placeholder={f.replace(/([A-Z])/g, " $1")}
                    value={passwordData[f]}
                    onChange={(e) =>
                      setPasswordData({
                        ...passwordData,
                        [f]: e.target.value,
                      })
                    }
                    className="w-full mb-2 px-3 py-2 rounded-lg border"
                  />
                )
              )}

              <button
                onClick={handlePasswordChange}
                className="w-full py-2 rounded-lg font-semibold mt-2"
                style={{ backgroundColor: colors.gold }}
              >
                {passwordLoading ? <Spinner /> : "Update Password"}
              </button>

              {passwordMessage && (
                <p className="text-center text-sm mt-2">
                  {passwordMessage}
                </p>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
