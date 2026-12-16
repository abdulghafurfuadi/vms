"use client";
import { Suspense ,useState } from "react";
import { useParams, useRouter } from "next/navigation";

import { mockApproverRecords } from "../../../mocks/approver.mock";

import "./approval.css";

type ApprovalAction = "approve" | "return" | null;

// Approval page
function ApprovalPageContent() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const record = mockApproverRecords.find(
    (item) => item.id === params.id
  );

  // Check selected evaluation
    console.log("URL ID:", params.id);
    console.log("Selected VPE:", record);
    console.log("Available records:", mockApproverRecords.length);

  // Confirmation modal
  const [action, setAction] = useState<ApprovalAction>(null);

  // Remarks
  const [remarks, setRemarks] = useState("");

  // Validation
  const [error, setError] = useState("");

  // Demo result
  const [result, setResult] = useState("");

  // Close confirmation
  const closeModal = () => {
    setAction(null);
    setRemarks("");
    setError("");
  };

  // Open confirmation
  const openModal = (selectedAction: ApprovalAction) => {
    setRemarks("");
    setError("");
    setAction(selectedAction);
  };

  // Confirm action
  const handleConfirm = () => {
    if (!record || !action) return;

    if (action === "return" && !remarks.trim()) {
      setError("Remarks are required to return this VPE.");
      return;
    }

    // Frontend demonstration only
    setResult(
      action === "approve"
        ? "Approval validation successful. Backend submission is not connected yet."
        : "Return validation successful. Backend submission is not connected yet."
    );

    closeModal();
  };

  // Missing evaluation
  if (!record) {
    return (
      <main className="approval-page">
        <div className="approval-card">
          <h1>Evaluation Not Found</h1>

          <p>
            The requested VPE record could not be found.
          </p>

          <button
            type="button"
            className="approval-primary-button"
            onClick={() => router.push("/home/approver")}
          >
            Back to Dashboard
          </button>
        </div>
      </main>
    );
  }

  const canTakeAction =
    record.canApprove &&
    record.status === "Pending Approval";

  const showFinalScore =
    record.status === "Completed" &&
    record.score !== null;

  return (
    <main className="approval-page">

      {/* Back to dashboard */}
      <button
        type="button"
        className="approval-back-button"
        onClick={() => router.push("/home/approver")}
      >
        <span aria-hidden="true">←</span>
        <span>Back to Approver Dashboard</span>
      </button>

      {/* Page heading */}
      <div className="approval-heading">
        <div>
          <h1>Vendor Performance Evaluation</h1>

          <p>
            Review the evaluation before making an
            approval decision.
          </p>
        </div>

        <span className="approval-status">
          {record.status}
        </span>
      </div>

      {/* Evaluation details */}
      <section className="approval-card">
        <h2>Evaluation Information</h2>

        <div className="approval-details-grid">

          <div className="approval-detail">
            <span>PO / LA Number</span>
            <strong>{record.poLaNo}</strong>
          </div>

          <div className="approval-detail">
            <span>Vendor</span>
            <strong>{record.vendor}</strong>
          </div>

          <div className="approval-detail">
            <span>PO / LA Description</span>
            <strong>{record.description}</strong>
          </div>

          <div className="approval-detail">
            <span>Approval Stage</span>
            <strong>{record.approvalStage}</strong>
          </div>

          <div className="approval-detail">
            <span>Current Status</span>
            <strong>{record.status}</strong>
          </div>

          <div className="approval-detail">
            <span>Pending Action PIC</span>
            <strong>
              {record.pendingActionBy ?? "Not assigned"}
            </strong>
          </div>

        </div>
      </section>

      {/* Evaluation score */}
      <section className="approval-card">
        <h2>Evaluation Score</h2>

        <div className="approval-score-box">
          <strong>
            {record.score === null
              ? "Not Available"
              : `${record.score}%`}
          </strong>

          <span>
            {showFinalScore
              ? "Final A–H Score"
              : record.scoreScope === "A-G"
                ? "Provisional A–G Score"
                : "Provisional A–H Score"}
          </span>
        </div>

        {!showFinalScore && (
          <p className="approval-note">
            The final grade will only be available
            after PD/CMD Approver approval.
          </p>
        )}
      </section>

      {/* Evaluation review placeholder */}
      <section className="approval-card">
        <h2>Evaluation Review</h2>

        <p className="approval-note">
          Detailed Section I, Section II, Section H,
          supporting documents, and DVA approval
          history will be connected here.
        </p>
      </section>

      {/* Approval actions */}
      {canTakeAction && (
        <section className="approval-card">
          <h2>Approval Decision</h2>

          <p className="approval-note">
            Review all evaluation details before
            approving or returning this VPE.
          </p>

          <div className="approval-actions">

            <button
              type="button"
              className="approval-return-button"
              onClick={() => openModal("return")}
            >
              Return for Amendment
            </button>

            <button
              type="button"
              className="approval-primary-button"
              onClick={() => openModal("approve")}
            >
              Approve
            </button>

          </div>
        </section>
      )}

      {/* Demo result */}
      {result && (
        <div className="approval-demo-message" role="status">
          <span>{result}</span>

          <button
            type="button"
            aria-label="Dismiss message"
            onClick={() => setResult("")}
          >
            ×
          </button>
        </div>
      )}

      {/* Confirmation modal */}
      {action && (
        <div className="approval-modal-overlay">
          <div
            className="approval-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="approval-modal-title"
          >

            <h2 id="approval-modal-title">
              {action === "approve"
                ? "Confirm Approval"
                : "Return for Amendment"}
            </h2>

            <p>
              {action === "approve"
                ? "Are you sure you want to approve this evaluation?"
                : "Are you sure you want to return this evaluation for amendment?"}
            </p>

            {/* Remarks */}
            <label
              htmlFor="approval-remarks"
              className="approval-remarks-label"
            >
              Remarks{" "}
              {action === "return"
                ? "(Required)"
                : "(Optional)"}
            </label>

            <textarea
              id="approval-remarks"
              value={remarks}
              onChange={(event) => {
                setRemarks(event.target.value);
                setError("");
              }}
              placeholder={
                action === "return"
                  ? "Please state what needs to be amended..."
                  : "Enter remarks (optional)..."
              }
              className={error ? "approval-input-error" : ""}
              aria-invalid={Boolean(error)}
              aria-describedby={
                error ? "approval-remarks-error" : undefined
              }
              rows={4}
            />

            {error && (
              <p
                id="approval-remarks-error"
                className="approval-error"
                role="alert"
              >
                {error}
              </p>
            )}

            {/* Modal actions */}
            <div className="approval-modal-actions">

              <button
                type="button"
                className="approval-cancel-button"
                onClick={closeModal}
              >
                Cancel
              </button>

              <button
                type="button"
                className={
                  action === "approve"
                    ? "approval-primary-button"
                    : "approval-return-button"
                }
                onClick={handleConfirm}
              >
                {action === "approve"
                  ? "Confirm Approve"
                  : "Confirm Return"}
              </button>

            </div>
          </div>
        </div>
      )}

    </main>
  );
}
// Approval page with Suspense boundary
export default function ApprovalPage() {
  return (
    <Suspense
      fallback={
        <main className="approval-page">
          <div className="approval-card">
            <h2>Loading evaluation details...</h2>
            <p>Please wait while the evaluation is loaded.</p>
          </div>
        </main>
      }
    >
      <ApprovalPageContent />
    </Suspense>
  );
}