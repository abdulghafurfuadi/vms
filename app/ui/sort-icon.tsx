interface SortIconProps {
  active: boolean;
  direction: "asc" | "desc";
}

// Shared sort indicator
export default function SortIcon({
  active,
  direction,
}: SortIconProps) {
  return (
    <svg
      className="vms-sort-icon"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        className={
          active && direction === "asc"
            ? "vms-sort-arrow-active"
            : "vms-sort-arrow"
        }
        d="m7 9 5-5 5 5"
      />

      <path
        className={
          active && direction === "desc"
            ? "vms-sort-arrow-active"
            : "vms-sort-arrow"
        }
        d="m7 15 5 5 5-5"
      />
    </svg>
  );
}
