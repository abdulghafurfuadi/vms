"use client";

import "./overview.css";

// Welcome component properties
interface WelcomeProps {
  userName?: string;
  onCreateVPE?: () => void;
}

// Plus icon
function PlusIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </svg>
  );
}

// Welcome component
export default function Welcome({
  userName = "User",
  onCreateVPE,
}: WelcomeProps) {

  // Handle Create VPE button
  const handleCreateVPE = () => {
    if (onCreateVPE) {
      onCreateVPE();
    } else {
      alert("Create VPE functionality will be added soon.");
    }
  };

  return (
    <section className="home-welcome">

      {/* Welcome message */}
      <div className="home-welcome-text">

        <h1 className="home-welcome-title">
          Hi, {userName}!
        </h1>

        <p className="home-welcome-subtitle">
          Here&apos;s an overview of your VPE status.
        </p>

      </div>

      {/* Create VPE button */}
      <button
        type="button"
        className="home-create-button"
        onClick={handleCreateVPE}
      >
        <PlusIcon />

        <span>Create VPE</span>
      </button>

    </section>
  );
}