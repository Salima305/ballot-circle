import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/api";
import StudentSidebar from "../../components/student/StudentSidebar";

function StudentAnnouncements() {
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState("");
  const [announcements, setAnnouncements] = useState([]);

  const [loadingElections, setLoadingElections] = useState(true);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await api.get("/elections");
        setElections(response.data.data);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load elections.",
        );
      } finally {
        setLoadingElections(false);
      }
    };

    fetchElections();
  }, []);

  useEffect(() => {
    if (!selectedElection) {
      setAnnouncements([]);
      return;
    }

    const fetchAnnouncements = async () => {
      setLoadingAnnouncements(true);

      try {
        const response = await api.get(
          `/elections/${selectedElection}/announcements`,
        );

        setAnnouncements(response.data.data);
      } catch (error) {
        toast.error(
          error.response?.data?.message || "Failed to load announcements.",
        );
      } finally {
        setLoadingAnnouncements(false);
      }
    };

    fetchAnnouncements();
  }, [selectedElection]);

  return (
    <div className="flex min-h-screen bg-[#F8F7F2]">
      <StudentSidebar />

      <main className="flex-1 p-6 md:p-8">
        <h1 className="mb-2 text-2xl font-bold text-[#1E293B]">
          Announcements
        </h1>

        <p className="mb-6 text-gray-600">
          Stay updated with announcements from your elections.
        </p>

        <div className="mb-6 max-w-md">
          <label
            htmlFor="election"
            className="mb-2 block text-sm font-medium text-gray-700"
          >
            Select Election
          </label>

          <select
            id="election"
            value={selectedElection}
            onChange={(event) => setSelectedElection(event.target.value)}
            disabled={loadingElections}
            className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-[#D4A853]"
          >
            <option value="">Choose an election</option>

            {elections.map((election) => (
              <option key={election._id} value={election._id}>
                {election.title}
              </option>
            ))}
          </select>
        </div>

        {loadingElections && <p>Loading elections...</p>}

        {!loadingElections && elections.length === 0 && (
          <p className="text-gray-500">No elections available.</p>
        )}

        {!selectedElection && elections.length > 0 && (
          <p className="text-gray-500">
            Select an election to view its announcements.
          </p>
        )}

        {loadingAnnouncements && <p>Loading announcements...</p>}

        {!loadingAnnouncements &&
          selectedElection &&
          announcements.length === 0 && (
            <p className="text-gray-500">
              No announcements for this election yet.
            </p>
          )}

        {!loadingAnnouncements && announcements.length > 0 && (
          <div className="mt-6 space-y-5">
            {announcements.map((announcement) => (
              <article
                key={announcement.announcementId}
                className="rounded-2xl border border-[#ddd5c7] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-xl font-bold text-[#06284d]">
                      {announcement.title}
                    </h2>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[#6b7280]">
                      {announcement.message}
                    </p>

                    <p className="mt-4 text-xs text-[#8b6f47]">
                      {announcement.createdAt
                        ? new Date(announcement.createdAt).toLocaleString()
                        : ""}
                    </p>
                  </div>

                  <span
                    className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                      announcement.status === "active"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {announcement.status === "active" ? "Active" : "Closed"}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default StudentAnnouncements;
