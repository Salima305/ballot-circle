import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiHash,
  FiCalendar,
  FiEdit2,
  FiSave,
  FiX,
  FiShield,
} from "react-icons/fi";

import api from "../../api/api";
import StudentSidebar from "../../components/student/StudentSidebar";

const ProfileCard = ({
  icon: Icon,
  label,
  children,
  description,
  className = "",
}) => (
  <div
    className={`rounded-2xl flex min-w-0 items-start gap-4 border border-[#e5dccb] bg-[#faf8f2] p-6 ${className}`}
  >
    <div className="rounded-2xl flex h-13 w-13 shrink-0 items-center justify-center border border-[#ddd3c0] bg-[#fffdf8] p-3 text-[#06284d]">
      <Icon size={23} />
    </div>

    <div className="min-w-0 flex-1">
      <p className="text-xs font-bold uppercase tracking-wide text-[#6b7280]">
        {label}
      </p>

      <div className="mt-2 break-words font-semibold text-[#374151]">
        {children}
      </div>

      {description && (
        <p className="mt-2 text-sm text-[#9ca3af]">{description}</p>
      )}
    </div>
  </div>
);

function StudentProfile() {
  const [profile, setProfile] = useState(null);
  const [phone, setPhone] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Fetch the student's profile
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/students/profile");
        const student = response.data.data;

        setProfile(student);
        setPhone(student.phone || "");
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load your profile.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // Display the student's initials
  const name = profile?.name || "Student";

  const initials = name
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  // Cancel editing and restore the saved phone number
  const handleCancel = () => {
    setPhone(profile?.phone || "");
    setIsEditing(false);
  };

  // Save the updated phone number
  const handleSave = async () => {
    if (phone.trim() && !/^[+\d][\d\s()-]{5,19}$/.test(phone.trim())) {
      toast.error("Please enter a valid phone number.");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put("/students/profile", {
        phone: phone.trim(),
      });

      const updatedPhone = response.data.data?.phone ?? phone.trim();

      setProfile((previousProfile) => ({
        ...previousProfile,
        phone: updatedPhone,
      }));

      setPhone(updatedPhone);
      setIsEditing(false);

      toast.success("Profile updated successfully.");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to update your profile.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <StudentSidebar />

      <main className="min-w-0 flex-1 overflow-y-auto p-6 md:p-6">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#f59e0b]">
              Account
            </p>

            <h1 className="mt-2 text-4xl font-bold text-[#06284d]">Profile</h1>

            <p className="mt-2 text-gray-500">
              View and update your student account information.
            </p>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-6 text-center text-sm text-gray-500">
              Loading your profile...
            </div>
          ) : !profile ? (
            <div className="rounded-2xl border border-[#e5dccb] bg-[#fffdf8] p-6 text-center">
              <p className="font-semibold text-[#374151]">
                Unable to load your profile.
              </p>

              <p className="mt-2 text-sm text-gray-500">
                Please refresh the page and try again.
              </p>
            </div>
          ) : (
            <section className="rounded-2xl overflow-hidden border border-[#d9d3c5] bg-[#fffdf8] shadow-sm">
              <div className="flex flex-col gap-6 border-b border-[#d9d3c5] bg-[#f7f3e8] p-6 sm:flex-row sm:items-center sm:justify-between md:p-6">
                <div className="flex items-center gap-6">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center border-2 border-[#06284d] bg-[#fffdf8] text-2xl font-bold text-[#06284d]">
                    {initials}
                  </div>

                  <div className="min-w-0">
                    <h2 className="break-words text-2xl font-bold text-[#06284d] md:text-3xl">
                      {name}
                    </h2>

                    <p className="mt-2 text-gray-500">Student Account</p>

                    <span className="mt-4 inline-flex items-center gap-2 border border-[#d9d3c5] bg-[#fffdf8] px-4 py-2 text-xs font-bold uppercase tracking-wide text-[#06284d]">
                      <FiShield size={15} />
                      Student
                    </span>
                  </div>
                </div>

                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="rounded-lg inline-flex shrink-0 items-center justify-center gap-3 bg-[#06284d] px-6 py-4 font-semibold text-white transition hover:bg-[#0a3b6d]"
                  >
                    <FiEdit2 size={19} />
                    Edit Profile
                  </button>
                )}
              </div>

              <div className="p-6 md:p-8">
                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-[#06284d]">
                    Account Information
                  </h2>

                  <p className="mt-2 text-gray-500">
                    Your registered student account details.
                  </p>
                </div>

                <div className="grid gap-6 md:grid-cols-2">
                  <ProfileCard icon={FiUser} label="Full Name">
                    {profile.name || "Not available"}
                  </ProfileCard>

                  <ProfileCard
                    icon={FiMail}
                    label="Email Address"
                    description="Email cannot be changed."
                  >
                    {profile.email || "Not available"}
                  </ProfileCard>

                  <ProfileCard icon={FiHash} label="Roll Number">
                    {profile.rollNo || "Not available"}
                  </ProfileCard>

                  <ProfileCard
                    icon={FiPhone}
                    label="Phone Number"
                    className={isEditing ? "bg-white" : ""}
                  >
                    {isEditing ? (
                      <input
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="Enter your phone number"
                        disabled={saving}
                        className="w-full rounded-md border border-[#d9d3c5] bg-white px-3 py-2 font-medium text-[#06284d] outline-none focus:border-[#06284d] focus:ring-2 focus:ring-[#06284d]/10"
                      />
                    ) : (
                      profile.phone || "Not provided"
                    )}
                  </ProfileCard>

                  <ProfileCard icon={FiCalendar} label="Attendance">
                    {profile.attendancePercentage ?? 0}%
                  </ProfileCard>

                  <ProfileCard icon={FiShield} label="Role">
                    Student
                  </ProfileCard>
                </div>

                {isEditing && (
                  <div className="mt-6 flex flex-col gap-3 border-t border-[#e5dccb] pt-6 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={handleCancel}
                      disabled={saving}
                      className="rounded-lg inline-flex items-center justify-center gap-2 border border-[#d9d3c5] bg-white px-5 py-3 font-semibold text-[#374151] transition hover:bg-[#f7f3e8] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <FiX size={18} />
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleSave}
                      disabled={saving}
                      className="rounded-lg inline-flex items-center justify-center gap-2 bg-[#06284d] px-5 py-3 font-semibold text-white transition hover:bg-[#0a3b6d] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <FiSave size={18} />
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default StudentProfile;
