import Election from "../models/Election.js";

const updateElectionStatusService = async () => {
  const now = new Date();

  const elections = await Election.find({
    status: {
      $nin: ["draft", "closed", "cancelled"],
    },
  });

  for (const election of elections) {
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
    if (newStatus !== election.status) {
      election.status = newStatus;

      if (newStatus === "closed") {
        election.closedAt = now;
        election.closedBy = null;
      }

      await election.save();
    }
  }
};

export { updateElectionStatusService };
