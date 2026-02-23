import { useEffect, useRef, useState } from "react";
import api from "../utils/api.js";
import { useAuth } from "../components/AuthProvider.jsx";
import { useToast } from "../components/ToastProvider.jsx";

const initialProfile = {
  firstName: "",
  lastName: "",
  email: "",
  mobileNumber: "",
  gender: "",
  idNumber: "",
  taxIdentificationNumber: "",
  taxIdentificationCountry: "",
  residentialAddress: "",
  avatar: ""
};

export default function SettingsPage() {
  const { user, setUser, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [profile, setProfile] = useState(initialProfile);
  const fileRef = useRef(null);

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        mobileNumber: user.mobileNumber || "",
        gender: user.gender || "",
        idNumber: user.idNumber || "",
        taxIdentificationNumber: user.taxIdentificationNumber || "",
        taxIdentificationCountry: user.taxIdentificationCountry || "",
        residentialAddress: user.residentialAddress || "",
        avatar: user.avatar || ""
      });
    } else {
      refreshUser();
    }
  }, [user]);

  const handleChange = (key, value) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleProfileSave = async () => {
    try {
      const payload = {
        ...profile,
        name: `${profile.firstName} ${profile.lastName}`.trim() || user?.name || "",
        firstName: profile.firstName,
        lastName: profile.lastName,
        email: profile.email,
        mobileNumber: profile.mobileNumber,
        gender: profile.gender,
        idNumber: profile.idNumber,
        taxIdentificationNumber: profile.taxIdentificationNumber,
        taxIdentificationCountry: profile.taxIdentificationCountry,
        residentialAddress: profile.residentialAddress,
        avatar: profile.avatar
      };
      const { data } = await api.put("/users/update", payload);
      setUser(data);
      addToast("Profile updated.", "success");
    } catch {
      addToast("Failed to update profile.", "error");
    }
  };

  const handlePasswordChange = async () => {
    const currentPassword = window.prompt("Current password") || "";
    const newPassword = window.prompt("New password") || "";
    if (!currentPassword || !newPassword) return;
    try {
      await api.put("/users/change-password", { currentPassword, newPassword });
      addToast("Password updated.", "success");
    } catch {
      addToast("Password update failed.", "error");
    }
  };

  const handleAvatarUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const form = new FormData();
      form.append("avatar", file);
      const { data } = await api.post("/users/avatar", form, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      setUser(data);
      setProfile((prev) => ({ ...prev, avatar: data.avatar || "" }));
      addToast("Avatar updated.", "success");
    } catch {
      addToast("Avatar upload failed.", "error");
    } finally {
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold">Settings</h2>
        <p className="text-sm text-slate-500">Company profile and role permissions.</p>
      </div>

      <div className="card p-6 lg:p-8">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          {profile.avatar ? (
            <img src={profile.avatar} alt="avatar" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-2xl font-semibold text-white">
              {(user?.name || "U").charAt(0).toUpperCase()}
            </div>
          )}
          <button onClick={() => fileRef.current?.click()} className="rounded-xl bg-blue-600 px-4 py-2 text-sm text-white">
            Upload New
          </button>
          <button onClick={() => handleChange("avatar", "")} className="rounded-xl border border-slate-200 px-4 py-2 text-sm">
            Delete avatar
          </button>
          <input ref={fileRef} type="file" className="hidden" accept="image/*" onChange={handleAvatarUpload} />
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs text-slate-500">First Name</label>
            <input value={profile.firstName} onChange={(e) => handleChange("firstName", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Last Name</label>
            <input value={profile.lastName} onChange={(e) => handleChange("lastName", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Email</label>
            <input value={profile.email} onChange={(e) => handleChange("email", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Mobile Number</label>
            <input value={profile.mobileNumber} onChange={(e) => handleChange("mobileNumber", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Gender</label>
            <select value={profile.gender} onChange={(e) => handleChange("gender", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm">
              <option value="">Select</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">ID</label>
            <input value={profile.idNumber} onChange={(e) => handleChange("idNumber", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Tax Identification Number</label>
            <input value={profile.taxIdentificationNumber} onChange={(e) => handleChange("taxIdentificationNumber", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs text-slate-500">Tax Identification Country</label>
            <input value={profile.taxIdentificationCountry} onChange={(e) => handleChange("taxIdentificationCountry", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1 block text-xs text-slate-500">Residential Address</label>
            <textarea value={profile.residentialAddress} onChange={(e) => handleChange("residentialAddress", e.target.value)} className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm" rows={3} />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button onClick={handleProfileSave} className="rounded-xl bg-slate-900 px-4 py-2 text-sm text-white">Save Changes</button>
          <button onClick={handlePasswordChange} className="rounded-xl border border-slate-200 px-4 py-2 text-sm">Change Password</button>
        </div>
      </div>

      <div className="card p-6 lg:col-span-2">
        <h3 className="text-lg font-semibold">Role Permissions</h3>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {["Owner", "Manager", "Staff"].map((role) => (
            <div key={role} className="rounded-xl border border-slate-100 p-4 dark:border-slate-800">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100">{role}</p>
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Configure access to reports, stock, and employee data.
              </p>
              <button className="mt-4 text-xs text-blue-600">Edit permissions</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}