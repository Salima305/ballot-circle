import Election from "../models/Election.js";
import ElectionCategory from "../models/ElectionCategory.js";
import { countEligibleVoters } from "./votingServices.js";

const updateElectionStatusService = async () => {
  const now = new Date();

  // 1. Load every election that can still change.
  //    "draft" is no longer excluded, so the job can move drafts forward.
  const elections = await Election.find({
    status: {
      $nin: ["closed", "cancelled"],
    },
  });

  for (const election of elections) {
    // 2. Safety guard: a draft only goes live once the teacher has
    //    added at least one active category. Otherwise skip it.
    if (election.status === "draft") {
      const activeCategoryCount = await ElectionCategory.countDocuments({
        electionId: election._id,
        isActive: true,
      });

      if (activeCategoryCount === 0) {
        continue;
      }
    }

    // 3. Work out the status from the dates (first matching branch wins).
    let newStatus = election.status;

    if (now >= election.votingEnd) {
      newStatus = "closed";
    } else if (election.status === "voting_open") {
      newStatus = "voting_open";
    } else if (now >= election.candidateApplicationEnd) {
      newStatus = "review";
    } else if (now >= election.candidateApplicationStart) {
      newStatus = "application_open";
    }
    // If none matched, the election stays as it is
    // (e.g. a draft whose application window hasn't started yet).

    // 4. Save only if something actually changed.
    if (newStatus !== election.status) {
      election.status = newStatus;

      if (newStatus === "closed") {
        election.closedAt = now;
        election.closedBy = null; // null = closed by the system, not a teacher
        // Freeze the number of eligible voters on voting day.
        election.eligibleVoterCount = await countEligibleVoters(election);
      }

      await election.save();
    }
  }
};

export { updateElectionStatusService };
