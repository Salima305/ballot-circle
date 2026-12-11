import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../../api/api";
import TeacherSidebar from "../../components/teacher/TeacherSidebar";
import { ANNOUNCEMENT_STATUS, statusInfo } from "../../utils/statusLabels";

function TeacherAnnouncements() {
  const [elections, setElections] = useState([]);
  const [selectedElection, setSelectedElection] = useState("");

  const [announcements, setAnnouncements] = useState([]);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");

  const [loadingElections, setLoadingElections] = useState(true);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [editingAnnouncementId, setEditingAnnouncementId] = useState(null);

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
      setLoadingAnnouncements(false);
      return;
    }

    let active = true;
    setLoadingAnnouncements(true);
    setAnnouncements([]);

    api
      .get(`/elections/${selectedElection}/announcements`)
      .then((response) => {
        if (active) {
          setAnnouncements(response.data.data);
        }
      })
      .catch((error) => {
        if (active) {
          toast.error(
            error.response?.data?.message || "Failed to load announcements.",
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoadingAnnouncements(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedElection]);

  const handleCreateAnnouncement = async (event) => {
    event.preventDefault();

    if (!selectedElection || !title.trim() || !message.trim()) {
      toast.error("Please select an election and fill in all fields.");
      return;
    }

    const isEditing = Boolean(editingAnnouncementId);
    setSubmitting(true);

    try {
      if (isEditing) {
        const response = await api.put(
          `/announcements/${editingAnnouncementId}`,
          {
            title: title.trim(),
            message: message.trim(),
          },
        );

        setAnnouncements((current) =>
          current.map((announcement) =>
            announcement.announcementId === editingAnnouncementId
              ? response.data.data
              : announcement,
          ),
        );

        toast.success("Announcement updated successfully.");
        setEditingAnnouncementId(null);
      } else {
        await api.post(`/elections/${selectedElection}/announcements`, {
          title: title.trim(),
          message: message.trim(),
        });

        toast.success("Announcement created successfully.");

        const response = await api.get(
          `/elections/${selectedElection}/announcements`,
        );
        setAnnouncements(response.data.data);
      }

      setTitle("");
      setMessage("");
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          (isEditing
            ? "Failed to update announcement."
            : "Failed to create announcement."),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditAnnouncement = (announcement) => {
    setEditingAnnouncementId(announcement.announcementId);
    setTitle(announcement.title);
    setMessage(announcement.message);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEditing = () => {
    setEditingAnnouncementId(null);
    setTitle("");
    setMessage("");
  };

  const handleCloseAnnouncement = async (announcementId) => {
    try {
      await api.put(`/announcements/${announcementId}/close`);

      toast.success("Announcement closed successfully.");

      const response = await api.get(
        `/elections/${selectedElection}/announcements`,
      );

      setAnnouncements(response.data.data);
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to close announcement.",
      );
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f7f3e8]">
      <TeacherSidebar />

      <main className="min-w-0 flex-1 p-6 md:p-8">
        <h1 className="text-2xl font-bold text-[#06284d]">Announcements</h1>

        <p className="mt-2 mb-8 text-gray-600">
          Create and manage election announcements.
        </p>

        <section className="mb-8 rounded-2xl border border-[#e5dccb] bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#06284d]">
            {editingAnnouncementId
              ? "Edit Announcement"
              : "Create Announcement"}
          </h2>

          <form onSubmit={handleCreateAnnouncement} className="space-y-5">
            <div>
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
                disabled={
                  loadingElections ||
                  submitting ||
                  Boolean(editingAnnouncementId)
                }
                className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-[#d4a853] focus:ring-1 focus:ring-[#d4a853]"
              >
                <option value="">Choose an election</option>

                {elections.map((election) => (
                  <option key={election._id} value={election._id}>
                    {election.title}
                  </option>
                ))}
              </select>

              {loadingElections && (
                <p className="mt-2 text-sm text-gray-500">
                  Loading elections...
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="announcement-title"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Announcement Title
              </label>

              <input
                id="announcement-title"
                type="text"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Enter announcement title"
                maxLength={150}
                disabled={submitting}
                className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-[#d4a853] focus:ring-1 focus:ring-[#d4a853]"
              />
            </div>

            <div>
              <label
                htmlFor="announcement-message"
                className="mb-2 block text-sm font-medium text-gray-700"
              >
                Message
              </label>

              <textarea
                id="announcement-message"
                rows={5}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Write your announcement..."
                disabled={submitting}
                className="w-full resize-y rounded-lg border border-gray-300 p-3 outline-none focus:border-[#d4a853] focus:ring-1 focus:ring-[#d4a853]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || loadingElections}
              className="rounded-lg bg-[#06284d] px-6 py-3 font-semibold text-white transition hover:bg-[#0a3a68] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting
                ? editingAnnouncementId
                  ? "Saving..."
                  : "Publishing..."
                : editingAnnouncementId
                  ? "Save Changes"
                  : "Publish Announcement"}
            </button>
            {editingAnnouncementId && (
              <button
                type="button"
                onClick={cancelEditing}
                disabled={submitting}
                className="ml-3 rounded-lg border border-gray-300 px-6 py-3 font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
              >
                Cancel Edit
              </button>
            )}
          </form>
        </section>
        <section className="rounded-2xl border border-[#e5dccb] bg-white p-6 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold text-[#06284d]">
            Published Announcements
          </h2>

          {!selectedElection ? (
            <p className="text-sm text-gray-500">
              Select an election to view its announcements.
            </p>
          ) : loadingAnnouncements ? (
            <p className="text-sm text-gray-500">Loading announcements...</p>
          ) : announcements.length === 0 ? (
            <p className="text-sm text-gray-500">
              No announcements published for this election yet.
            </p>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement) => (
                <article
                  key={announcement.announcementId}
                  className="rounded-xl border border-gray-200 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="font-semibold text-[#06284d]">
                      {announcement.title}
                    </h3>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        statusInfo(ANNOUNCEMENT_STATUS, announcement.status).badge
                      }`}
                    >
{statusInfo(ANNOUNCEMENT_STATUS, announcement.status).label}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                    {announcement.message}
                  </p>

                  <p className="mt-4 text-xs text-gray-400">
                    Published:{" "}
                    {new Date(announcement.createdAt).toLocaleString()}
                  </p>
                  {announcement.status === "active" && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => handleEditAnnouncement(announcement)}
                        disabled={submitting || Boolean(editingAnnouncementId)}
                        className="rounded-lg border border-[#06284d] px-4 py-2 text-sm font-medium text-[#06284d] transition hover:bg-[#06284d] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Edit Announcement
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleCloseAnnouncement(announcement.announcementId)
                        }
                        disabled={Boolean(editingAnnouncementId)}
                        className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Close Announcement
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default TeacherAnnouncements;
