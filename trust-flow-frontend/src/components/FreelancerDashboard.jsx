import { useCallback, useEffect, useState } from "react";
import { ESCROW_STATUS_LABEL, MILESTONE_STATUS_LABEL } from "../config";
import {
  calcProgress,
  fetchEscrowsForRole,
  formatAmount,
  formatDeadline,
  getTrustFlow,
  sendTx,
  shortAddr,
} from "../utils/contract";

function canSubmit(escrow, milestone) {
  return escrow.status === 0 && milestone.status === 0;
}

export default function FreelancerDashboard({ account }) {
  const [escrows, setEscrows] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [feedback, setFeedback] = useState(null);
  const [activeAction, setActiveAction] = useState("");

  const loadEscrows = useCallback(async () => {
    setIsLoading(true);

    try {
      const results = await fetchEscrowsForRole(account, "freelancer");
      const sorted = [...results].sort((left, right) => right.id - left.id);
      setEscrows(sorted);
      setFeedback(null);
    } catch (error) {
      setFeedback({
        type: "error",
        msg: error?.shortMessage || error?.message || "Failed to load freelancer escrows.",
      });
    } finally {
      setIsLoading(false);
    }
  }, [account]);

  useEffect(() => {
    loadEscrows();
  }, [loadEscrows]);

  async function handleSubmitMilestone(escrowId, milestoneIndex) {
    const actionKey = `${escrowId}-${milestoneIndex}`;
    setActiveAction(actionKey);
    setFeedback({ type: "loading", msg: "Confirm milestone submission in MetaMask." });

    try {
      const trustFlow = await getTrustFlow();
      const result = await sendTx(() =>
        trustFlow.submitMilestone(BigInt(escrowId), BigInt(milestoneIndex))
      );

      if (!result.success) {
        setFeedback({ type: "error", msg: result.error });
        return;
      }

      setFeedback({
        type: "success",
        msg: `Milestone ${milestoneIndex + 1} submitted for review.`,
      });
      await loadEscrows();
    } catch (error) {
      setFeedback({
        type: "error",
        msg: error?.shortMessage || error?.message || "Failed to submit milestone.",
      });
    } finally {
      setActiveAction("");
    }
  }

  return (
    <div className="client-dashboard">
      <div className="panel-header">
        <h2>Freelancer Dashboard</h2>
        <button className="secondary-button" onClick={loadEscrows} disabled={isLoading}>
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="message-box message-box--success">
        Viewing escrows assigned to freelancer <strong>{account}</strong>
      </div>

      {feedback?.type === "loading" && (
        <div className="message-box message-box--loading">{feedback.msg}</div>
      )}

      {feedback?.type === "success" && (
        <div className="message-box message-box--success">{feedback.msg}</div>
      )}

      {feedback?.type === "error" && (
        <div className="message-box message-box--error">{feedback.msg}</div>
      )}

      {isLoading ? (
        <div className="empty-state">Loading freelancer escrows...</div>
      ) : escrows.length === 0 ? (
        <div className="empty-state">
          No escrows found for this freelancer wallet yet.
        </div>
      ) : (
        <div className="escrow-list">
          {escrows.map((escrow) => {
            const progress = calcProgress(escrow.amountReleased, escrow.totalAmount);

            return (
              <article key={escrow.id} className="escrow-card">
                <div className="escrow-card__top">
                  <div>
                    <p className="escrow-id">Escrow #{escrow.id}</p>
                    <h3>{ESCROW_STATUS_LABEL[escrow.status] || "Unknown status"}</h3>
                  </div>
                  <span className="status-pill status-pill--ok">
                    {formatAmount(escrow.totalAmount, escrow.tokenType)}
                  </span>
                </div>

                <div className="escrow-meta">
                  <div className="detail-row">
                    <span>Client</span>
                    <strong>{shortAddr(escrow.client)}</strong>
                  </div>
                  <div className="detail-row">
                    <span>Arbiter</span>
                    <strong>{shortAddr(escrow.arbiter)}</strong>
                  </div>
                  <div className="detail-row">
                    <span>Released</span>
                    <strong>{formatAmount(escrow.amountReleased, escrow.tokenType)}</strong>
                  </div>
                  <div className="detail-row">
                    <span>Deadline</span>
                    <strong>{formatDeadline(escrow.deadline)}</strong>
                  </div>
                </div>

                <div className="progress-block">
                  <div className="summary-bar">
                    <span>Progress</span>
                    <strong>{progress}%</strong>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${progress}%` }} />
                  </div>
                </div>

                <div className="milestones-list">
                  {escrow.milestones.map((milestone) => {
                    const actionKey = `${escrow.id}-${milestone.index}`;
                    return (
                      <div key={actionKey} className="milestone-card">
                        <div className="milestone-number">{milestone.index + 1}</div>
                        <div className="milestone-copy">
                          <strong>{milestone.title}</strong>
                          <span>
                            {MILESTONE_STATUS_LABEL[milestone.status] || "Unknown"}
                          </span>
                        </div>
                        <div className="milestone-copy">
                          <strong>{formatAmount(milestone.amount, escrow.tokenType)}</strong>
                          <span>Milestone amount</span>
                        </div>
                        {canSubmit(escrow, milestone) ? (
                          <button
                            className="primary-button milestone-action"
                            onClick={() => handleSubmitMilestone(escrow.id, milestone.index)}
                            disabled={activeAction === actionKey}
                          >
                            {activeAction === actionKey ? "Submitting..." : "Submit"}
                          </button>
                        ) : (
                          <div className="milestone-state">
                            {escrow.status !== 0
                              ? "Escrow not active"
                              : milestone.status === 1
                                ? "Waiting for client review"
                                : milestone.status === 2
                                  ? "Already approved"
                                  : "Unavailable"}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
