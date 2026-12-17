"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { VPE, VPEStatus } from "../../types/vpe";
import SortIcon from "../../ui/sort-icon";

import "../../ui/table.css";
import "./table.css";

// Table properties
interface TableProps {
  data: VPE[];
  selectedStatus: VPEStatus | null;
  onStatusChange: (status: VPEStatus | null) => void;
  onUpdateVPE: (id: string, changes: Partial<VPE>) => void;
}

type SortKey = "poLaNo" | "description" | "vendor" | "score";
type SortDirection = "asc" | "desc";
type FilterType = "status" | "action" | null;
type Grade = "A" | "B" | "C" | "D" | "E";

// Official VPE grading
function getGrade(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  if (score >= 40) return "D";

  return "E";
}

// Table icons
function Icon({ name }: { name: string }) {
  const icons: Record<string, React.ReactNode> = {

    filter: (
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    ),

    eye: (
      <>
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),

    edit: (
      <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
    ),

    bell: (
      <>
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </>
    ),

    excel: (
      <>
        <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v4a2 2 0 0 0 2 2h4" />
        <path d="M8 13h2M14 13h2M8 17h2M14 17h2" />
      </>
    ),
  };

  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

// VPE status badge colours
const statusClasses: Record<VPEStatus, string> = {
  "Not Started": "home-vpe-not-started",
  "In Progress": "home-vpe-in-progress",
  "Pending Evaluation": "home-vpe-pending-evaluation",
  "Pending Approval": "home-vpe-pending",
  "Return for Amendment": "home-vpe-returned",
  "Completed": "home-vpe-completed",
};


// Main 
export default function Table({
  data,
  selectedStatus,
  onStatusChange,
  onUpdateVPE,
}: TableProps) {
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] =
    useState<10 | 15 | 25 | 50>(15);

  const [sortKey, setSortKey] = useState<SortKey>("poLaNo");
  const [sortDirection, setSortDirection] =
    useState<SortDirection>("desc");

  const [actionFilter, setActionFilter] = useState("");
  const [openFilter, setOpenFilter] = useState<FilterType>(null);

  const [dropdownPosition, setDropdownPosition] = useState({
    top: 0,
    left: 0,
  });

  const dropdownRef = useRef<HTMLDivElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) return;

      const insideDropdown = dropdownRef.current?.contains(target);
      const insideStatus = statusButtonRef.current?.contains(target);
      const insideAction = actionButtonRef.current?.contains(target);

      if (!insideDropdown && !insideStatus && !insideAction) {
        setOpenFilter(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenFilter(null);
      }
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Close dropdowns when scrolling
  useEffect(() => {
    if (!openFilter) return;

    const close = () => setOpenFilter(null);

    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);

    return () => {
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [openFilter]);

  // Open a floating filter menu
  const toggleFilter = (
    type: Exclude<FilterType, null>,
    button: HTMLButtonElement
  ) => {
    if (openFilter === type) {
      setOpenFilter(null);
      return;
    }

    const rect = button.getBoundingClientRect();

    setDropdownPosition({
      top: rect.bottom + 6,
      left: Math.max(
        8,
        Math.min(rect.left, window.innerWidth - 218)
      ),
    });

    setOpenFilter(type);
  };

  // Available pending actions
  const availableActions = useMemo(
    () =>
      [...new Set(
        data
          .map((record) => record.pendingAction)
          .filter((value): value is string => value !== null)
      )],
    [data]
  );

  // Filter and sort records
  const filteredRecords = useMemo(() => {
    const result = data.filter((record) => {
      const matchesStatus =
        !selectedStatus || record.status === selectedStatus;

      const matchesAction =
        !actionFilter || record.pendingAction === actionFilter;

      return matchesStatus && matchesAction;
    });

    result.sort((a, b) => {
      const aValue = a[sortKey];
      const bValue = b[sortKey];

      if (aValue === null && bValue === null) return 0;
      if (aValue === null) return 1;
      if (bValue === null) return -1;

      const comparison =
        typeof aValue === "number" &&
        typeof bValue === "number"
          ? aValue - bValue
          : String(aValue).localeCompare(
              String(bValue),
              undefined,
              { numeric: true }
            );

      return sortDirection === "asc"
        ? comparison
        : -comparison;
    });

    return result;
  }, [
    data,
    selectedStatus,
    actionFilter,
    sortKey,
    sortDirection,
  ]);

  // Pagination
  const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / rowsPerPage)
  );

  

  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * rowsPerPage;

  const visibleRecords = filteredRecords.slice(
    startIndex,
    startIndex + rowsPerPage
  );

  // Generate compact pagination
  const getPageNumbers = (): (number | string)[] => {
    if (totalPages <= 5) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

  const pages = new Set<number>();

  pages.add(1);
  pages.add(totalPages);

  // Show nearby pages
  for (
    let pageNumber = Math.max(1, currentPage - 1);
    pageNumber <= Math.min(totalPages, currentPage + 1);
    pageNumber++
  ) {
    pages.add(pageNumber);
  }

  // Show first four pages when near the beginning
  if (currentPage <= 3) {
    for (let pageNumber = 1; pageNumber <= 4; pageNumber++) {
      pages.add(pageNumber);
    }
  }

  // Show last four pages when near the end
  if (currentPage >= totalPages - 2) {
    for (
      let pageNumber = totalPages - 3;
      pageNumber <= totalPages;
      pageNumber++
    ) {
      pages.add(pageNumber);
    }
  }

  const sortedPages = [...pages].sort((a, b) => a - b);

  const result: (number | string)[] = [];

  sortedPages.forEach((pageNumber, index) => {
    if (index > 0) {
      const previousPage = sortedPages[index - 1];
      const gap = pageNumber - previousPage;

      if (gap === 2) {
        result.push(previousPage + 1);
      } else if (gap > 2) {
        result.push("...");
      }
    }

    result.push(pageNumber);
  });

  return result;
};

  const changeStatus = (status: VPEStatus | null) => {
    setActionFilter("");
    onStatusChange(status);
    setPage(1);
    setOpenFilter(null);
  };

  const changeAction = (action: string) => {
    setActionFilter(action);
    onStatusChange(null);
    setPage(1);
    setOpenFilter(null);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }

    setPage(1);
    setOpenFilter(null);
  };

  // Export filtered records
  const exportCSV = () => {
    const headers = [
      "PO / LA No.",
      "PO / LA Description",
      "Vendor",
      "VPE Status",
      "Pending Action",
      "Pending Action By",
      "Score",
    ];

    const escapeCSV = (value: string | number | null) => {
      let text = String(value ?? "");

      if (/^\s*[=+\-@]/.test(text)) {
        text = "'" + text;
      }

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = filteredRecords.map((record) => [
      record.poLaNo,
      record.description,
      record.vendor,
      record.status,
      record.pendingAction,
      record.pendingActionBy,
      record.score,
    ]);

    const csv = [
      headers.map(escapeCSV).join(","),
      ...rows.map((row) => row.map(escapeCSV).join(",")),
    ].join("\r\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "VPE_Records.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
    setOpenFilter(null);
  };

  // Homepage filter options
  const homeStatusOptions: VPEStatus[] = [
    "Not Started",
    "In Progress",
    "Pending Approval",
    "Return for Amendment",
  ];

  // Filter options
  const options =
    openFilter === "status"
      ? ["All Statuses", ...homeStatusOptions]
      : openFilter === "action"
        ? ["All Actions", ...availableActions]
        : [];

  return (
    <section className="home-table-section">
      {/* Export button */}
      <div className="home-table-toolbar">
        <button
          type="button"
          className="home-table-export"
          onClick={exportCSV}
        >
          <Icon name="excel" />
          Export to Excel
        </button>
      </div>

      {/* Table */}
      <div className="vms-table-container">
        <div className="vms-table-wrapper">
          <table className="vms-table home-vpe-table">
            <thead>
              <tr>
                <th
                  aria-sort={
                    sortKey === "poLaNo"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleSort("poLaNo")}
                  >
                    PO / LA No.
                    <SortIcon
                      active={sortKey === "poLaNo"}
                      direction={sortDirection}
                    />
                  </button>
        
                </th>
                <th
                  aria-sort={
                    sortKey === "description"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleSort("description")}
                  >
                    PO / LA Description 
                    <SortIcon
                        active={sortKey === "description"}
                        direction={sortDirection}
                      />
                  </button>
                </th>

                <th
                  aria-sort={
                    sortKey === "vendor"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleSort("vendor")}
                  >
                    Vendor Name 
                    <SortIcon
                      active={sortKey === "vendor"}
                      direction={sortDirection}
                    />
                  </button>
                </th>

                <th>
                  <div className="home-vpe-filter-header">
                    VPE Status

                    <button
                      ref={statusButtonRef}
                      type="button"
                      className={`home-vpe-filter-button ${
                        selectedStatus !== null || openFilter === "status"
                          ? "vms-filter-active"
                          : ""
                      }`}
                      aria-label="Filter VPE status"
                      aria-expanded={openFilter === "status"}
                      aria-haspopup="true"
                      onClick={(event) =>
                        toggleFilter("status", event.currentTarget)
                      }
                    >
                      <Icon name="filter" />
                    </button>
                  </div>
                </th>

                <th>
                  <div className="home-vpe-filter-header">
                    Pending Action

                    <button
                      ref={actionButtonRef}
                      type="button"
                      className={`home-vpe-filter-button ${
                        actionFilter !== "" || openFilter === "action"
                          ? "vms-filter-active"
                          : ""
                      }`}
                      aria-label="Filter pending action"
                      aria-expanded={openFilter === "action"}
                      aria-haspopup="true"
                      onClick={(event) =>
                        toggleFilter("action", event.currentTarget)
                      }
                    >
                      <Icon name="filter" />
                    </button>
                  </div>
                </th>

                <th
                  aria-sort={
                    sortKey === "score"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleSort("score")}
                  >
                    Score 
                    <SortIcon
                      active={sortKey === "score"}
                      direction={sortDirection}
                    />
                  </button>
                </th>

                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {visibleRecords.map((record) => (
                <tr key={record.id}>
                  <td className="home-vpe-number">
                    {record.poLaNo}
                  </td>

                  <td>{record.description}</td>

                  <td>{record.vendor}</td>

                  <td>
                    <span
                      className={`home-vpe-status ${
                        statusClasses[record.status]
                      }`}
                    >
                      {record.status}
                    </span>
                  </td>

                  <td>
                    {record.pendingAction ? (
                      <div className="home-vpe-pending-cell">
                        <strong>{record.pendingAction}</strong>
                        <span>{record.pendingActionBy ?? "Unassigned"}</span>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td>
                    {record.status !== "Completed" || record.score === null ? (
                      "—"
                    ) : (
                      <span className="home-vpe-score">
                        <span
                          className={`home-vpe-grade home-grade-${getGrade(
                            record.score
                          ).toLowerCase()}`}
                        >
                          {getGrade(record.score)}
                        </span>

                        {record.score}%
                      </span>
                    )}
                  </td>

                  <td>
                    <div className="vms-table-actions">
                      <button
                        type="button"
                        className={`vms-table-action ${
                          record.viewed ? "active" : ""
                        }`}
                        title="Mark as viewed"
                        aria-label={`Mark ${record.poLaNo} as viewed`}
                        onClick={() =>
                          onUpdateVPE(record.id, { viewed: true })
                        }
                      >
                        <Icon name="eye" />
                      </button>

                      <button
                        type="button"
                        className="vms-table-action"
                        title="Edit VPE"
                        aria-label={`Edit ${record.poLaNo}`}
                        onClick={() =>
                          window.alert(
                            `Edit workflow for ${record.poLaNo} coming soon.`
                          )
                        }
                      >
                        <Icon name="edit" />
                      </button>


                      <button
                        type="button"
                        className={`vms-table-action ${
                          record.notificationsEnabled ? "active" : ""
                        }`}
                        title="Send Reminder"
                        aria-label={`Send Reminder for ${record.poLaNo}`}
                        aria-pressed={record.notificationsEnabled}
                        onClick={() =>
                          onUpdateVPE(record.id, {
                            notificationsEnabled:
                              !record.notificationsEnabled,
                          })
                        }
                      >
                        <Icon name="bell" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {visibleRecords.length === 0 && (
                <tr>
                  <td colSpan={7} className="vms-table-empty">
                    No VPE records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="vms-table-pagination">

          {/* Left: Record count */}
          <div>
            Showing{" "}
            <strong>
              {filteredRecords.length === 0 ? 0 : startIndex + 1}
              {"–"}
              {Math.min(
                startIndex + rowsPerPage,
                filteredRecords.length
              )}
            </strong>
            {" "}of{" "}
            <strong>{filteredRecords.length}</strong>
          </div>

          {/* Middle: Page navigation */}
          <div className="vms-pagination-buttons">

            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              ‹ Prev
            </button>

            {getPageNumbers().map((pageNumber, index) =>
              typeof pageNumber === "string" ? (
                <span
                  key={`ellipsis-${index}`}
                  className="vms-pagination-ellipsis"
                  aria-hidden="true"
                >
                  ...
                </span>
              ) : (
                <button
                  key={pageNumber}
                  type="button"
                  className={
                    currentPage === pageNumber ? "active" : ""
                  }
                  aria-current={
                    currentPage === pageNumber ? "page" : undefined
                  }
                  aria-label={`Go to page ${pageNumber}`}
                  onClick={() => setPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              )
            )}

    <button
      type="button"
      disabled={currentPage === totalPages}
      onClick={() => setPage(currentPage + 1)}
    >
      Next ›
    </button>

  </div>

  {/* Right: Rows per page */}
  <label className="vms-rows-selector">
    Rows per page:

    <select
      value={rowsPerPage}
      onChange={(event) => {
        setRowsPerPage(
          Number(event.target.value) as 10 | 15 | 25 | 50
        );

        setPage(1);
      }}
    >
      {[10, 15, 25, 50].map((value) => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
    </select>
  </label>

        </div>
            </div>

      {/* Floating filter menu */}
      {openFilter &&
        createPortal(
          <div
            ref={dropdownRef}
            className="home-vpe-dropdown"
            style={{
              top: dropdownPosition.top,
              left: dropdownPosition.left,
            }}
          >
            {options.map((option, index) => {
              const isSelected =
                openFilter === "status"
                  ? index === 0
                    ? selectedStatus === null
                    : selectedStatus === option
                  : index === 0
                    ? actionFilter === ""
                    : actionFilter === option;

              return (
                <button
                  key={option}
                  type="button"
                  className={isSelected ? "selected" : ""}
                  onClick={() => {
                    if (openFilter === "status") {
                      changeStatus(
                        index === 0
                          ? null
                          : (option as VPEStatus)
                      );
                    } else {
                      changeAction(index === 0 ? "" : option);
                    }
                  }}
                >
                  {option}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </section>
  );
}