
import { useEffect, useState } from "react";
import {
  UserRound, Building2, ShieldCheck, Bell, SlidersHorizontal,
  Save, LockKeyhole, Mail, Phone, MapPin, Eye, EyeOff,
  CheckCircle2, AlertCircle, RefreshCw
} from "lucide-react";
import "./Settings.css";

const API = "http://localhost:5000/api";

export default function Settings() {
  const [activeTab, setActiveTab] = useState("Profile");
  const [profile, setProfile] = useState({
    full_name: "",
    email: "",
    role: "",
    clinic_id: ""
  });

  const [clinic, setClinic] = useState({
    name: "",
    address: "",
    phone: ""
  });

  const [notifications, setNotifications] = useState({
    referrals: true,
    appointments: true,
    messages: true,
    urgent: true
  });

  const [preferences, setPreferences] = useState({
    compact: false,
    reminders: true
  });

  const [passwords, setPasswords] = useState({
    current: "",
    newPassword: "",
    confirm: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const tabs = [
    { name: "Profile", icon: UserRound },
    { name: "Clinic", icon: Building2 },
    { name: "Notifications", icon: Bell },
    { name: "Security", icon: ShieldCheck },
    { name: "Preferences", icon: SlidersHorizontal }
  ];

  const token = localStorage.getItem("token");

  useEffect(() => {
    async function loadSettings() {
      try {
        if (!token) {
          setError("Please log in to load your account information.");
          return;
        }

        const response = await fetch(`${API}/auth/me`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load profile.");
        }

        const user = data.user || {};

        setProfile({
          full_name: user.full_name || "",
          email: user.email || "",
          role: user.role || "",
          clinic_id: user.clinic_id || ""
        });

        if (user.clinic_id) {
          const clinicResponse = await fetch(
            `${API}/clinics/${user.clinic_id}`
          );

          const clinicData = await clinicResponse.json();

          if (clinicResponse.ok && clinicData.clinic) {
            setClinic({
              name: clinicData.clinic.name || "",
              address: clinicData.clinic.address || "",
              phone: clinicData.clinic.phone || ""
            });
          }
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [token]);

  function showNotice(text, isError = false) {
    setMessage(isError ? "" : text);
    setError(isError ? text : "");
  }

  function updateProfileField(field, value) {
    setProfile((previous) => ({
      ...previous,
      [field]: value
    }));
  }

  function updateClinicField(field, value) {
    setClinic((previous) => ({
      ...previous,
      [field]: value
    }));
  }

  function toggleNotification(field) {
    setNotifications((previous) => ({
      ...previous,
      [field]: !previous[field]
    }));
  }

  function togglePreference(field) {
    setPreferences((previous) => ({
      ...previous,
      [field]: !previous[field]
    }));
  }

  function saveLocalSettings() {
    localStorage.setItem(
      "setu_notifications",
      JSON.stringify(notifications)
    );

    localStorage.setItem(
      "setu_preferences",
      JSON.stringify(preferences)
    );

    showNotice("Your preferences have been saved on this device.");
  }

  function changePassword() {
    if (!passwords.current || !passwords.newPassword || !passwords.confirm) {
      showNotice("Please fill in all password fields.", true);
      return;
    }

    if (passwords.newPassword.length < 10) {
      showNotice("New password must contain at least 10 characters.", true);
      return;
    }

    if (passwords.newPassword !== passwords.confirm) {
      showNotice("New passwords do not match.", true);
      return;
    }

    showNotice(
      "Password update API is not connected yet. Your password has not been changed.",
      true
    );
  }

  function saveProfile() {
    showNotice(
      "Profile update API is not connected yet. No profile changes were saved.",
      true
    );
  }

  function saveClinic() {
    showNotice(
      "Clinic update API is not connected yet. No clinic changes were saved.",
      true
    );
  }

  useEffect(() => {
    const savedNotifications = localStorage.getItem("setu_notifications");
    const savedPreferences = localStorage.getItem("setu_preferences");

    if (savedNotifications) {
      try {
        setNotifications(JSON.parse(savedNotifications));
      } catch {
        localStorage.removeItem("setu_notifications");
      }
    }

    if (savedPreferences) {
      try {
        setPreferences(JSON.parse(savedPreferences));
      } catch {
        localStorage.removeItem("setu_preferences");
      }
    }
  }, []);

  return (
    <div className="settings-page">
      <div className="settings-heading">
        <div>
          <span className="settings-eyebrow">ACCOUNT MANAGEMENT</span>
          <h1>Settings</h1>
          <p>Manage your profile, clinic and account preferences.</p>
        </div>

        <div className="settings-heading-icon">
          <SlidersHorizontal size={27} />
        </div>
      </div>

      {message && (
        <div className="settings-alert success">
          <CheckCircle2 size={19} />
          {message}
        </div>
      )}

      {error && (
        <div className="settings-alert error">
          <AlertCircle size={19} />
          {error}
        </div>
      )}

      <div className="settings-layout">
        <aside className="settings-sidebar">
          <div className="settings-user">
            <div className="settings-avatar">
              {profile.full_name
                ? profile.full_name.charAt(0).toUpperCase()
                : "S"}
            </div>
            <div>
              <strong>{profile.full_name || "SETU User"}</strong>
              <span>{profile.role || "Account"}</span>
            </div>
          </div>

          <div className="settings-nav">
            {tabs.map(({ name, icon: Icon }) => (
              <button
                key={name}
                className={activeTab === name ? "selected" : ""}
                onClick={() => {
                  setActiveTab(name);
                  showNotice("");
                }}
              >
                <Icon size={18} />
                {name}
              </button>
            ))}
          </div>
        </aside>

        <section className="settings-panel">
          {loading ? (
            <div className="settings-loading">
              <RefreshCw size={22} />
              Loading account settings...
            </div>
          ) : (
            <>
              {activeTab === "Profile" && (
                <>
                  <div className="settings-section-heading">
                    <UserRound size={21} />
                    <div>
                      <h2>Personal Information</h2>
                      <p>View and manage your account details.</p>
                    </div>
                  </div>

                  <div className="settings-form">
                    <label>
                      Full Name
                      <div className="settings-input">
                        <UserRound size={18} />
                        <input
                          value={profile.full_name}
                          onChange={(e) =>
                            updateProfileField("full_name", e.target.value)
                          }
                          placeholder="Enter your full name"
                        />
                      </div>
                    </label>

                    <label>
                      Email Address
                      <div className="settings-input">
                        <Mail size={18} />
                        <input
                          type="email"
                          value={profile.email}
                          onChange={(e) =>
                            updateProfileField("email", e.target.value)
                          }
                          placeholder="Enter your email"
                        />
                      </div>
                    </label>

                    <label>
                      Account Role
                      <input value={profile.role} disabled />
                    </label>

                    <label>
                      Clinic ID
                      <input value={profile.clinic_id} disabled />
                    </label>
                  </div>

                  <div className="settings-footer">
                    <button className="settings-save" onClick={saveProfile}>
                      <Save size={17} /> Save Profile
                    </button>
                  </div>
                </>
              )}

              {activeTab === "Clinic" && (
                <>
                  <div className="settings-section-heading">
                    <Building2 size={21} />
                    <div>
                      <h2>Clinic Information</h2>
                      <p>Manage your registered clinic details.</p>
                    </div>
                  </div>

                  <div className="settings-form">
                    <label>
                      Clinic Name
                      <div className="settings-input">
                        <Building2 size={18} />
                        <input
                          value={clinic.name}
                          onChange={(e) =>
                            updateClinicField("name", e.target.value)
                          }
                          placeholder="Clinic name"
                        />
                      </div>
                    </label>

                    <label>
                      Contact Number
                      <div className="settings-input">
                        <Phone size={18} />
                        <input
                          value={clinic.phone}
                          onChange={(e) =>
                            updateClinicField("phone", e.target.value)
                          }
                          placeholder="Clinic contact number"
                        />
                      </div>
                    </label>

                    <label className="full-width">
                      Clinic Address
                      <div className="settings-input">
                        <MapPin size={18} />
                        <input
                          value={clinic.address}
                          onChange={(e) =>
                            updateClinicField("address", e.target.value)
                          }
                          placeholder="Full clinic address"
                        />
                      </div>
                    </label>
                  </div>

                  <div className="settings-footer">
                    <button className="settings-save" onClick={saveClinic}>
                      <Save size={17} /> Save Clinic Details
                    </button>
                  </div>
                </>
              )}

              {activeTab === "Notifications" && (
                <>
                  <div className="settings-section-heading">
                    <Bell size={21} />
                    <div>
                      <h2>Notification Preferences</h2>
                      <p>Choose which updates you want to receive.</p>
                    </div>
                  </div>

                  <div className="settings-options">
                    {[
                      ["referrals", "Referral Updates", "New and updated referrals."],
                      ["appointments", "Appointment Reminders", "Upcoming appointment alerts."],
                      ["messages", "New Messages", "Messages from connected clinics."],
                      ["urgent", "Urgent Notifications", "High-priority patient referrals."]
                    ].map(([key, title, description]) => (
                      <div className="settings-option" key={key}>
                        <div>
                          <strong>{title}</strong>
                          <p>{description}</p>
                        </div>
                        <button
                          className={`settings-switch ${notifications[key] ? "on" : ""}`}
                          onClick={() => toggleNotification(key)}
                          aria-label={`Toggle ${title}`}
                          aria-pressed={notifications[key]}
                        >
                          <span />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="settings-footer">
                    <button className="settings-save" onClick={saveLocalSettings}>
                      <Save size={17} /> Save Preferences
                    </button>
                  </div>
                </>
              )}

              {activeTab === "Security" && (
                <>
                  <div className="settings-section-heading">
                    <ShieldCheck size={21} />
                    <div>
                      <h2>Account Security</h2>
                      <p>Keep your SETU account protected.</p>
                    </div>
                  </div>

                  <div className="security-info">
                    <ShieldCheck size={23} />
                    <div>
                      <strong>Password Protection</strong>
                      <p>Your account password is securely stored as a hash.</p>
                    </div>
                  </div>

                  <div className="settings-form">
                    <label className="full-width">
                      Current Password
                      <div className="settings-input">
                        <LockKeyhole size={18} />
                        <input
                          type={showPassword ? "text" : "password"}
                          value={passwords.current}
                          onChange={(e) =>
                            setPasswords({ ...passwords, current: e.target.value })
                          }
                          placeholder="Enter current password"
                        />
                        <button
                          type="button"
                          className="password-eye"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </label>

                    <label>
                      New Password
                      <input
                        type="password"
                        value={passwords.newPassword}
                        onChange={(e) =>
                          setPasswords({ ...passwords, newPassword: e.target.value })
                        }
                        placeholder="Minimum 10 characters"
                      />
                    </label>

                    <label>
                      Confirm New Password
                      <input
                        type="password"
                        value={passwords.confirm}
                        onChange={(e) =>
                          setPasswords({ ...passwords, confirm: e.target.value })
                        }
                        placeholder="Confirm new password"
                      />
                    </label>
                  </div>

                  <div className="settings-footer">
                    <button className="settings-save" onClick={changePassword}>
                      <LockKeyhole size={17} /> Update Password
                    </button>
                  </div>
                </>
              )}

              {activeTab === "Preferences" && (
                <>
                  <div className="settings-section-heading">
                    <SlidersHorizontal size={21} />
                    <div>
                      <h2>Workspace Preferences</h2>
                      <p>Adjust how your SETU workspace behaves.</p>
                    </div>
                  </div>

                  <div className="settings-options">
                    {[
                      ["compact", "Compact Layout", "Use a more compact workspace layout."],
                      ["reminders", "Helpful Reminders", "Show reminders for pending activities."]
                    ].map(([key, title, description]) => (
                      <div className="settings-option" key={key}>
                        <div>
                          <strong>{title}</strong>
                          <p>{description}</p>
                        </div>
                        <button
                          className={`settings-switch ${preferences[key] ? "on" : ""}`}
                          onClick={() => togglePreference(key)}
                          aria-label={`Toggle ${title}`}
                          aria-pressed={preferences[key]}
                        >
                          <span />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="settings-footer">
                    <button className="settings-save" onClick={saveLocalSettings}>
                      <Save size={17} /> Save Preferences
                    </button>
                  </div>
                </>
              )}
            </>
          )}
        </section>
      </div>

      <p className="settings-note">
        <ShieldCheck size={15} />
        SETU · Account settings and preferences
      </p>
    </div>
  );
}
