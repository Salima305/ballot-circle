import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  FiMail,
  FiUser,
  FiShield,
  FiPhone,
  FiMapPin,
  FiEdit2,
  FiSave,
  FiX,
} from "react-icons/fi";

import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import { setUser } from "../../features/auth/authSlice";
import api from "../../api/api";
import { toast } from "react-toastify";

function TeacherProfile() {
  const dispatch = useDispatch();

  const user = useSelector((state) => state.auth.user);
  const [profile, setProfile] = useState(null);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);

        const response = await api.get("/teachers/profile");

        const data = response.data.data;

        setProfile(data);

        setForm({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      } catch (error) {
        console.error("PROFILE FETCH ERROR:", error);

        toast.error(error.response?.data?.message || "Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const name = profile?.name || user?.name || "Teacher";
  const email = profile?.email || user?.email || "—";
  const role = user?.role || "Teacher";

  const initials = name
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    if (!form.name.trim()) {
      toast.error("Name is required.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put("/teachers/profile", {
        name: form.name,
        phone: form.phone,
        address: form.address,
      });

      const updatedProfile = response.data.data;

      setProfile(updatedProfile);

      setForm({
        name: updatedProfile.name || "",
        phone: updatedProfile.phone || "",
        address: updatedProfile.address || "",
      });

      dispatch(
        setUser({
          ...user,
          name: updatedProfile.name,
          email: updatedProfile.email,
        }),
      );

      setIsEditing(false);
      toast.success(response.data.message || "Profile updated successfully.");
    } catch (error) {
      console.error("PROFILE UPDATE ERROR:", error);

      toast.error(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({
      name: profile?.name || "",
      phone: profile?.phone || "",
      address: profile?.address || "",
    });

    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="bg-[#f7f3e8] flex min-h-screen">
        <TeacherSidebar />

        <main className="flex min-w-0 flex-1 items-center justify-center p-6">
          <p className="text-sm font-medium text-[#6b7280]">
            Loading profile...
          </p>
        </main>
      </div>
    );
  }

  return (
    <div className="bg-[#f7f3e8] flex min-h-screen">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6 md:p-6">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f59e0b]">
              Account
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#06284d] md:text-4xl">
              Profile
            </h1>

            <p className="mt-2 text-sm text-[#6b7280]">
              View and update your teacher account information.
            </p>
          </div>

          <div className="rounded-2xl overflow-hidden border border-[#d9d3c5] bg-[#fffdf8]">
            <div className="flex flex-col gap-5 border-b border-[#d9d3c5] bg-[#f7f3e8] p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#06284d] bg-[#fffdf8] text-2xl font-bold text-[#06284d]">
                  {initials}
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-[#06284d]">{name}</h2>

                  <p className="mt-1 text-sm text-[#6b7280]">Teacher Account</p>

                  <span className="mt-3 inline-flex items-center rounded-full border border-[#d9d3c5] bg-[#fffdf8] px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#06284d]">
                    {role}
                  </span>
                </div>
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(true);
                  }}
                  className="rounded-lg inline-flex items-center justify-center gap-2 border border-[#06284d] bg-[#06284d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68]"
                >
                  <FiEdit2 size={16} />
                  Edit Profile
                </button>
              )}
            </div>

            <div className="p-6 md:p-6">
              <div className="mb-6">
                <h3 className="text-xl font-bold text-[#06284d]">
                  Account Information
                </h3>

                <p className="mt-1 text-sm text-[#6b7280]">
                  Your registered teacher account details.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-[#e2ddd2] bg-[#faf8f2] p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl overflow-hidden flex h-10 w-10 shrink-0 items-center justify-center border border-[#d9d3c5] bg-[#fffdf8] text-[#06284d]">
                      <FiUser size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                        Full Name
                      </p>

                      {isEditing ? (
                        <input
                          type="text"
                          name="name"
                          value={form.name}
                          onChange={handleChange}
                          className="rounded-lg mt-2 w-full border border-[#d9d3c5] bg-white px-3 py-2 text-sm text-[#374151] outline-none focus:border-[#06284d]"
                        />
                      ) : (
                        <p className="mt-1 font-semibold text-[#374151]">
                          {name}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e2ddd2] bg-[#faf8f2] p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl overflow-hidden flex h-10 w-10 shrink-0 items-center justify-center border border-[#d9d3c5] bg-[#fffdf8] text-[#06284d]">
                      <FiMail size={18} />
                    </div>

                    <div className="min-w-0">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                        Email
                      </p>

                      <p className="mt-1 break-all font-semibold text-[#374151]">
                        {email}
                      </p>

                      <p className="mt-1 text-xs text-[#9ca3af]">
                        Email cannot be changed.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e2ddd2] bg-[#faf8f2] p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl overflow-hidden flex h-10 w-10 shrink-0 items-center justify-center border border-[#d9d3c5] bg-[#fffdf8] text-[#06284d]">
                      <FiPhone size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                        Phone
                      </p>

                      {isEditing ? (
                        <input
                          type="text"
                          name="phone"
                          value={form.phone}
                          onChange={handleChange}
                          className="rounded-lg mt-2 w-full border border-[#d9d3c5] bg-white px-3 py-2 text-sm text-[#374151] outline-none focus:border-[#06284d]"
                        />
                      ) : (
                        <p className="mt-1 font-semibold text-[#374151]">
                          {profile?.phone || "—"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e2ddd2] bg-[#faf8f2] p-5">
                  <div className="flex items-start gap-3">
                    <div className="rounded-2xl overflow-hidden flex h-10 w-10 shrink-0 items-center justify-center border border-[#d9d3c5] bg-[#fffdf8] text-[#06284d]">
                      <FiMapPin size={18} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                        Address
                      </p>

                      {isEditing ? (
                        <textarea
                          name="address"
                          value={form.address}
                          onChange={handleChange}
                          rows={3}
                          className="rounded-lg mt-2 w-full resize-none border border-[#d9d3c5] bg-white px-3 py-2 text-sm text-[#374151] outline-none focus:border-[#06284d]"
                        />
                      ) : (
                        <p className="mt-1 font-semibold text-[#374151]">
                          {profile?.address || "—"}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e2ddd2] bg-[#faf8f2] p-5 md:col-span-2">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl overflow-hidden flex h-10 w-10 shrink-0 items-center justify-center border border-[#d9d3c5] bg-[#fffdf8] text-[#06284d]">
                      <FiShield size={18} />
                    </div>

                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
                        Role
                      </p>

                      <p className="mt-1 font-semibold text-[#374151]">
                        {role}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="mt-6 flex justify-end gap-3 border-t border-[#e2ddd2] pt-6">
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={saving}
                    className="rounded-lg inline-flex items-center gap-2 border border-[#d9d3c5] bg-[#fffdf8] px-4 py-2.5 text-sm font-semibold text-[#374151] transition hover:bg-[#f7f3e8] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FiX size={16} />
                    Cancel
                  </button>

                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="rounded-lg inline-flex items-center gap-2 bg-[#06284d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0b3a68] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <FiSave size={16} />
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default TeacherProfile;
