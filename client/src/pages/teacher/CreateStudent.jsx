import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";

function CreateStudent() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    rollNo: "",
    attendancePercentage: "",
  });
  const [loading, setLoading] = useState(false);
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.rollNo.trim() ||
      formData.attendancePercentage === ""
    ) {
      toast.error("Please fill in all fields");

      return;
    }
    const attendance = Number(formData.attendancePercentage);
    if (attendance < 0 || attendance > 100) {
      toast.error("Attendance must be between 0 and 100.");
      return;
    }
    try {
      setLoading(true);
      const response = await api.post("/students/invite", {
        name: formData.name.trim(),
        email: formData.email.trim(),
        rollNo: formData.rollNo.trim(),
        attendancePercentage: attendance,
      });
      if (response.data.data?.emailSent === false) {
        toast.warning(response.data.message);
      } else {
        toast.success("Student invitation sent successfully.");
      }
      navigate("/teacher/students");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to invite student.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6">
        <div className="mx-auto max-w-3xl">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[#f59e0b]">
              Student Management
            </p>

            <h1 className="mt-1 text-3xl font-bold text-[#06284d]">
              Add Student
            </h1>

            <p className="mt-1 text-sm text-[#6b7280]">
              Add a student and send an account invitation.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl mt-6 border border-[#d9d3c5] bg-[#fffdf8] p-6"
          >
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-semibold text-[#374151]">
                  Name
                </label>

                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter student name"
                  className="rounded-lg w-full border border-[#d9d3c5] bg-white px-4 py-3 outline-none focus:border-[#f59e0b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#374151]">
                  Email
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter student email"
                  className="rounded-lg w-full border border-[#d9d3c5] bg-white px-4 py-3 outline-none focus:border-[#f59e0b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#374151]">
                  Roll No.
                </label>

                <input
                  type="text"
                  name="rollNo"
                  value={formData.rollNo}
                  onChange={handleChange}
                  placeholder="Enter roll number"
                  className="rounded-lg w-full border border-[#d9d3c5] bg-white px-4 py-3 outline-none focus:border-[#f59e0b]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-[#374151]">
                  Attendance Percentage
                </label>

                <input
                  type="number"
                  name="attendancePercentage"
                  value={formData.attendancePercentage}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  placeholder="0 - 100"
                  className="rounded-lg w-full border border-[#d9d3c5] bg-white px-4 py-3 outline-none focus:border-[#f59e0b]"
                />
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate("/teacher/students")}
                className="rounded-lg border border-[#d9d3c5] bg-white px-5 py-3 font-semibold text-[#374151] hover:bg-[#f7f3e8]"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="rounded-lg bg-[#f59e0b] px-5 py-3 font-bold text-white hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Sending..." : "Send Invitation"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}

export default CreateStudent;
