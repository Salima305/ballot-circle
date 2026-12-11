// One place for every status label and badge colour in BallotCircle.
// The backend values (keys) never change; only how they are shown.

export const ELECTION_STATUS = {
  draft: {
    label: "Draft",
    badge: "border-[#d6c9a8] bg-[#f5efe1] text-[#795f20]",
  },
  application_open: {
    label: "Applications Open",
    badge: "border-[#e5b65c] bg-[#fff4d6] text-[#8a5a00]",
  },
  review: {
    label: "Under Review",
    badge: "border-[#c9b8df] bg-[#f3edf9] text-[#68458a]",
  },
  voting_open: {
    label: "Voting Open",
    badge: "border-[#9fc5a8] bg-[#edf7ef] text-[#35633e]",
  },
  closed: {
    label: "Closed",
    badge: "border-[#d2cec5] bg-[#efede9] text-[#66615a]",
  },
  cancelled: {
    label: "Cancelled",
    badge: "border-[#e0b5b5] bg-[#f9eded] text-[#8a3f3f]",
  },
};

export const CANDIDACY_STATUS = {
  draft: { label: "Draft", badge: "border-gray-200 bg-gray-50 text-gray-600" },
  collecting_supporters: {
    label: "Collecting Supporters",
    badge: "border-[#e5b65c] bg-[#fff4d6] text-[#8a5a00]",
  },
  // Not a real backend status: shown while collecting_supporters once the
  // required supporters have accepted (see getCandidacyStatus below).
  ready_to_submit: {
    label: "Ready to Submit",
    badge: "border-[#9fc5a8] bg-[#edf7ef] text-[#35633e]",
  },
  ready_for_review: {
    label: "Waiting for Teacher Review",
    badge: "border-[#c9b8df] bg-[#f3edf9] text-[#68458a]",
  },
  approved: {
    label: "Approved",
    badge: "border-[#9fc5a8] bg-[#edf7ef] text-[#35633e]",
  },
  rejected: {
    label: "Not Approved",
    badge: "border-[#e0b5b5] bg-[#f9eded] text-[#8a3f3f]",
  },
  withdrawn: {
    label: "Withdrawn",
    badge: "border-[#d2cec5] bg-[#efede9] text-[#66615a]",
  },
};

// Supporter invitations use capitalised values in the database.
export const SUPPORTER_STATUS = {
  Pending: { label: "Pending", badge: "bg-amber-50 text-amber-800" },
  Accepted: { label: "Accepted", badge: "bg-green-50 text-green-800" },
  Declined: { label: "Declined", badge: "bg-red-50 text-red-700" },
  Cancelled: { label: "Cancelled", badge: "bg-gray-100 text-gray-600" },
};

export const ANNOUNCEMENT_STATUS = {
  active: { label: "Active", badge: "bg-green-100 text-green-700" },
  closed: { label: "Closed", badge: "bg-gray-100 text-gray-600" },
};

export const STUDENT_STATUS = {
  invited: { label: "Invited", badge: "bg-amber-100 text-amber-700" },
  active: { label: "Active", badge: "bg-green-100 text-green-700" },
  suspended: { label: "Suspended", badge: "bg-red-100 text-red-700" },
};

// Look up a status; unknown values still show something readable.
export const statusInfo = (map, status) =>
  map[status] ?? {
    label: String(status ?? "Unknown").replaceAll("_", " "),
    badge: "border-gray-200 bg-gray-50 text-gray-600",
  };

// What the student should see for their candidacy right now.
export const getCandidacyStatus = (candidacy) => {
  if (
    candidacy?.status === "collecting_supporters" &&
    candidacy.acceptedSupporters >= candidacy.requiredSupporters
  ) {
    return CANDIDACY_STATUS.ready_to_submit;
  }
  return statusInfo(CANDIDACY_STATUS, candidacy?.status);
};

// A draft whose application start has passed will never move on by itself.
export const isStuckDraft = (election, now = new Date()) =>
  election?.status === "draft" &&
  new Date(election.candidateApplicationStart) <= now;
