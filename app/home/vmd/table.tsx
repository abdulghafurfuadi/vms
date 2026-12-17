"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";

import type { VMDRecord } from "../../types/vmd";
import type { VPEStatus } from "../../types/vpe";
import SortIcon from "../../ui/sort-icon";

import "../../ui/table.css";
import "./table.css";

// Table properties
// VMD table properties
interface VMDTableProps {
  data: VMDRecord[];
  selectedStatus: VPEStatus | null;
  onStatusChange: (status: VPEStatus | null) => void;
  onView: (record: VMDRecord) => void;
}

type SortKey =
  | "poLaNo"
  | "description"
  | "vendor"
  | "requestor"
  | "requestorApprover"
  | "pdCmd"
  | "pdCmdApprover"
  | "score";

type SortDirection = "asc" | "desc";
// Filter menu types
type FilterMenu = "status" | "action" | "department" | null;

// Final grade calculation
function getGrade(score: number) {
  if (score >= 90) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  if (score >= 40) return "D";

  return "E";
}

// View icon
function ViewIcon() {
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
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

// VMD status badge classes
const statusClasses: Record<VPEStatus, string> = {
  "Not Started": "vmd-badge-not-started",
  "In Progress": "vmd-badge-in-progress",
  "Pending Evaluation": "vmd-badge-pending-evaluation",
  "Pending Approval": "vmd-badge-pending-approval",
  "Return for Amendment": "vmd-badge-returned",
  "Completed": "vmd-badge-completed",
};

// Filter icon
function FilterIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
    </svg>
  );
}

// VMD table
export default function VMDTable({
  data,
  selectedStatus,
  onStatusChange,
  onView,
}: VMDTableProps) {
  
      // Pagination
  const [page, setPage] = useState(1);

  const [rowsPerPage, setRowsPerPage] =
    useState<10 | 12 | 15 | 25 | 50>(12);

  // Sorting
  const [sortKey, setSortKey] =
    useState<SortKey>("poLaNo");

  const [sortDirection, setSortDirection] =
    useState<SortDirection>("desc");

  // Filters
  const [actionFilter, setActionFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");

  const [openFilter, setOpenFilter] =
    useState<FilterMenu>(null);

  // Dropdown position
  const [filterPosition, setFilterPosition] = useState({
    top: 0,
    left: 0,
  });

  // Dropdown references
  const dropdownRef = useRef<HTMLDivElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);
  const departmentButtonRef = useRef<HTMLButtonElement>(null);

  // Sort records
  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(
        sortDirection === "asc" ? "desc" : "asc"
      );
    } else {
      setSortKey(key);
      setSortDirection("asc");
    }

    setPage(1);
    setOpenFilter(null);
  };
  
  // Filter and sort records
  const filteredRecords = useMemo(() => {
    const result = data.filter((record) => {
    const matchesStatus =
        !selectedStatus || record.status === selectedStatus;

    const matchesAction =
        !actionFilter || record.pendingAction === actionFilter;

    const matchesDepartment =
        !departmentFilter || record.department === departmentFilter;

    return matchesStatus && matchesAction && matchesDepartment;
    });

    result.sort((a, b) => {
      const valueA = a[sortKey];
      const valueB = b[sortKey];

      if (valueA === null && valueB === null) return 0;
      if (valueA === null) return 1;
      if (valueB === null) return -1;

      const comparison =
        typeof valueA === "number" &&
        typeof valueB === "number"
          ? valueA - valueB
          : String(valueA).localeCompare(
              String(valueB),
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
    departmentFilter,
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
// Available pending actions
const availableActions = useMemo(() => {
  return [
    ...new Set(
      data
        .map((record) => record.pendingAction)
        .filter((value): value is string => value !== null)
    ),
  ];
}, [data]);

// Available departments
const availableDepartments = useMemo(() => {
  return [...new Set(data.map((record) => record.department))];
}, [data]);

// Open or close a filter
const toggleFilter = (
  type: Exclude<FilterMenu, null>,
  button: HTMLButtonElement
) => {
  if (openFilter === type) {
    setOpenFilter(null);
    return;
  }

  const rect = button.getBoundingClientRect();
  const width = 210;

  setFilterPosition({
    top: rect.bottom + 6,
    left: Math.max(
      8,
      Math.min(rect.left, window.innerWidth - width - 8)
    ),
  });

  setOpenFilter(type);
};

    // Select a filter option
    const selectFilter = (value: string) => {
    if (openFilter === "status") {
        onStatusChange(value ? (value as VPEStatus) : null);
    }

    if (openFilter === "action") {
        setActionFilter(value);
    }

    if (openFilter === "department") {
        setDepartmentFilter(value);
    }

    setPage(1);
    setOpenFilter(null);
    };

    // Close dropdown on outside click or Escape
    useEffect(() => {
    const handleOutsideClick = (event: PointerEvent) => {
        const target = event.target;

        if (!(target instanceof Node)) return;

        const insideDropdown = dropdownRef.current?.contains(target);
        const insideStatus = statusButtonRef.current?.contains(target);
        const insideAction = actionButtonRef.current?.contains(target);
        const insideDepartment = departmentButtonRef.current?.contains(target);

        if (
        !insideDropdown &&
        !insideStatus &&
        !insideAction &&
        !insideDepartment
        ) {
        setOpenFilter(null);
        }
    };

    const handleEscape = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
        setOpenFilter(null);
        }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
        document.removeEventListener("pointerdown", handleOutsideClick);
        document.removeEventListener("keydown", handleEscape);
    };
    }, []);
  return (
    <section className="vmd-table-section">
        {/* Department filter */}
        <div className="vmd-table-toolbar">
        <span>
            Department: {departmentFilter || "All Departments"}
        </span>

        <button
            ref={departmentButtonRef}
            type="button"
            className={`vmd-department-button ${
              departmentFilter !== "" || openFilter === "department"
                ? "vmd-filter-active"
                : ""
            }`}
            aria-label="Filter by department"
            aria-expanded={openFilter === "department"}
            onClick={(event) =>
            toggleFilter("department", event.currentTarget)
            }
        >
            <FilterIcon />
            Filter
        </button>
        </div>
      <div className="vms-table-container">
        <div className="vms-table-wrapper">
          <table className="vms-table vmd-table">
            <colgroup>
              <col style={{ width: "145px" }} />
              <col style={{ width: "230px" }} />
              <col style={{ width: "150px" }} />
              <col style={{ width: "165px" }} />
              <col style={{ width: "175px" }} />
              <col style={{ width: "115px" }} />
              <col style={{ width: "180px" }} />
              <col style={{ width: "115px" }} />
              <col style={{ width: "175px" }} />
              <col style={{ width: "95px" }} />
              <col style={{ width: "80px" }} />
            </colgroup>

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
                <div className="vmd-filter-header">
                    <span>VPE Status</span>

                    <button
                    ref={statusButtonRef}
                    type="button"
                    className={`vmd-filter-button ${
                      selectedStatus !== null || openFilter === "status"
                        ? "vmd-filter-active"
                        : ""
                    }`}
                    aria-label="Filter VPE status"
                    aria-expanded={openFilter === "status"}
                    aria-haspopup="true"
                    onClick={(event) =>
                        toggleFilter("status", event.currentTarget)
                    }
                    >
                    <FilterIcon />
                    </button>
                </div>
                </th>

                <th>
                <div className="vmd-filter-header">
                    <span>Pending Action</span>

                    <button
                    ref={actionButtonRef}
                    type="button"
                    className={`vmd-filter-button ${
                      actionFilter !== "" || openFilter === "action"
                        ? "vmd-filter-active"
                        : ""
                    }`}
                    aria-label="Filter pending action"
                    aria-expanded={openFilter === "action"}
                    onClick={(event) =>
                        toggleFilter("action", event.currentTarget)
                    }
                    >
                    <FilterIcon />
                    </button>
                </div>
                </th>

                <th
                  aria-sort={
                    sortKey === "requestor"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleSort("requestor")}
                  >
                    Requestor
                    <SortIcon
                      active={sortKey === "requestor"}
                      direction={sortDirection}
                    />
                  </button>
                </th>

                <th
                  aria-sort={
                    sortKey === "requestorApprover"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("requestorApprover")
                    }
                  >
                    Requestor Approver
                    <SortIcon
                      active={sortKey === "requestorApprover"}
                      direction={sortDirection}
                    />
                  </button>
                </th>

                <th
                  aria-sort={
                    sortKey === "pdCmd"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() => handleSort("pdCmd")}
                  >
                    PD / CMD
                    <SortIcon
                      active={sortKey === "pdCmd"}
                      direction={sortDirection}
                    />
                  </button>
                </th>

                <th
                  aria-sort={
                    sortKey === "pdCmdApprover"
                      ? sortDirection === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    onClick={() =>
                      handleSort("pdCmdApprover")
                    }
                  >
                    PD/CMD Approver
                    <SortIcon
                      active={sortKey === "pdCmdApprover"}
                      direction={sortDirection}
                    />
                  </button>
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
                  <td className="vmd-po-number">
                    {record.poLaNo}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="vmd-description-link"
                      onClick={() => onView(record)}
                    >
                      {record.description}
                    </button>
                  </td>

                  <td>{record.vendor}</td>

                  <td>
                    <span
                      className={`vmd-status-badge ${
                        statusClasses[record.status]
                      }`}
                    >
                      {record.status}
                    </span>
                  </td>

                  <td>
                    {record.pendingAction ? (
                      <div className="vmd-pending-action">
                        <strong>{record.pendingAction}</strong>

                        <span>
                          {record.pendingActionBy ?? "Unassigned"}
                        </span>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td>{record.requestor}</td>

                  <td>{record.requestorApprover}</td>

                  <td>{record.pdCmd}</td>

                  <td>{record.pdCmdApprover}</td>

                  <td>
                    {record.finalApproved &&
                    record.score !== null ? (
                      <div className="vmd-score">
                        <span
                          className={`vmd-grade vmd-grade-${getGrade(
                            record.score
                          ).toLowerCase()}`}
                        >
                          {getGrade(record.score)}
                        </span>

                        <strong>{record.score}%</strong>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td>
                    <div className="vms-table-actions">
                      <button
                        type="button"
                        className="vms-table-action"
                        title="View Summary"
                        aria-label={`View summary for ${record.poLaNo}`}
                        onClick={() => onView(record)}
                      >
                        <ViewIcon />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {visibleRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={11}
                    className="vms-table-empty"
                  >
                    No VPE records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="vms-table-pagination">
          <div>
            Showing{" "}
            <strong>
              {filteredRecords.length === 0 ? 0 : startIndex + 1}
              {" – "}
              {Math.min(
                startIndex + rowsPerPage,
                filteredRecords.length
              )}
            </strong>
            {" "}of{" "}
            <strong>{filteredRecords.length}</strong>
          </div>
          <div className="vms-pagination-buttons">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setPage(currentPage - 1)}
            >
              ‹ Prev
            </button>

            {Array.from(
              { length: totalPages },
              (_, index) => index + 1
            ).map((pageNumber) => (
              <button
                key={pageNumber}
                type="button"
                className={
                  currentPage === pageNumber ? "active" : ""
                }
                aria-current={
                  currentPage === pageNumber
                    ? "page"
                    : undefined
                }
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}

            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setPage(currentPage + 1)}
            >
              Next ›
            </button>
          </div>

          <label className="vms-rows-selector">
            Rows per page:

            <select
              value={rowsPerPage}
              onChange={(event) => {
                setRowsPerPage(
                  Number(event.target.value) as
                    | 10
                    | 12
                    | 15
                    | 25
                    | 50
                );

                setPage(1);
              }}
            >
              {[10, 12, 15, 25, 50].map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {/* Floating filter dropdown */}
        {openFilter &&
        createPortal(
            <div
            ref={dropdownRef}
            className="vmd-filter-dropdown"
            style={{
                top: filterPosition.top,
                left: filterPosition.left,
            }}
            >
            {(
                openFilter === "status"
                ? [
                    "All Statuses",
                    "Not Started",
                    "In Progress",
                    "Pending Evaluation",
                    "Pending Approval",
                    "Return for Amendment",
                    "Completed",
                    ]
                : openFilter === "action"
                    ? ["All Actions", ...availableActions]
                    : ["All Departments", ...availableDepartments]
            ).map((option, index) => {
                // Check selected filter
                const isSelected =
                openFilter === "status"
                    ? index === 0
                    ? selectedStatus === null
                    : selectedStatus === option
                    : openFilter === "action"
                    ? index === 0
                        ? actionFilter === ""
                        : actionFilter === option
                    : index === 0
                        ? departmentFilter === ""
                        : departmentFilter === option;

                return (
                <button
                    key={option}
                    type="button"
                    className={isSelected ? "selected" : ""}
                    aria-pressed={isSelected}
                    onClick={() =>
                    selectFilter(index === 0 ? "" : option)
                    }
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