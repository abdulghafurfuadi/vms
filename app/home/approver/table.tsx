"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { createPortal } from "react-dom";

import type { VPEStatus } from "../../types/vpe";
import type { ApproverRecord } from "../../mocks/approver.mock";
import SortIcon from "../../ui/sort-icon";

import "../../ui/table.css";
import "./table.css";

// Component properties
interface ApproverTableProps {
  data: ApproverRecord[];
  selectedStatus: VPEStatus | null;
  onStatusChange: (status: VPEStatus | null) => void;
  onView: (record: ApproverRecord) => void;
  onOpenApproval: (record: ApproverRecord) => void;
}

type SortKey =
  | "poLaNo"
  | "description"
  | "vendor"
  | "score";

type SortDirection = "asc" | "desc";

type FilterType = "status" | "action" | null;

type Grade = "A" | "B" | "C" | "D" | "E";

// Approver filter options
const approverStatuses: VPEStatus[] = [
  "Pending Approval",
  "Return for Amendment",
  "Completed",
];

// Grade calculation
function getGrade(score: number): Grade {
  if (score >= 90) return "A";
  if (score >= 70) return "B";
  if (score >= 55) return "C";
  if (score >= 40) return "D";

  return "E";
}

// Status styling
const statusClasses: Record<VPEStatus, string> = {
  "Not Started": "approver-badge-not-started",
  "In Progress": "approver-badge-in-progress",
  "Pending Evaluation": "approver-badge-pending",
  "Pending Approval": "approver-badge-pending",
  "Return for Amendment": "approver-badge-returned",
  "Completed": "approver-badge-completed",
};

// Reusable icon
function Icon({
  name,
}: {
  name: "filter" | "eye" | "edit";
}) {
  const icons = {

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

// Approver table
export default function ApproverTable({
  data,
  selectedStatus,
  onStatusChange,
  onView,
  onOpenApproval,
}: ApproverTableProps) {
  // Pagination
  const [page, setPage] = useState(1);

  const [rowsPerPage, setRowsPerPage] =
    useState<10 | 15 | 25 | 50>(10);

  // Sorting
  const [sortKey, setSortKey] =
    useState<SortKey>("poLaNo");

  const [sortDirection, setSortDirection] =
    useState<SortDirection>("desc");

  // Filtering
  const [actionFilter, setActionFilter] = useState("");

  const [openFilter, setOpenFilter] =
    useState<FilterType>(null);

  const [dropdownPosition, setDropdownPosition] =
    useState({
      top: 0,
      left: 0,
    });

  // Dropdown references
  const dropdownRef = useRef<HTMLDivElement>(null);
  const statusButtonRef = useRef<HTMLButtonElement>(null);
  const actionButtonRef = useRef<HTMLButtonElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;

      if (!(target instanceof Node)) return;

      const insideDropdown =
        dropdownRef.current?.contains(target);

      const insideStatus =
        statusButtonRef.current?.contains(target);

      const insideAction =
        actionButtonRef.current?.contains(target);

      if (
        !insideDropdown &&
        !insideStatus &&
        !insideAction
      ) {
        setOpenFilter(null);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenFilter(null);
      }
    };

    document.addEventListener(
      "pointerdown",
      handlePointerDown
    );

    document.addEventListener(
      "keydown",
      handleEscape
    );

    return () => {
      document.removeEventListener(
        "pointerdown",
        handlePointerDown
      );

      document.removeEventListener(
        "keydown",
        handleEscape
      );
    };
  }, []);

  // Close dropdown when scrolling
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

  // Open floating filter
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
  const availableActions = useMemo(() => {
    return [
      ...new Set(
        data
          .map((record) => record.pendingAction)
          .filter(
            (value): value is string => value !== null
          )
      ),
    ];
  }, [data]);

  // Filter and sort
  const filteredRecords = useMemo(() => {
    const result = data.filter((record) => {
      const matchesStatus =
        !selectedStatus ||
        record.status === selectedStatus;

      const matchesAction =
        !actionFilter ||
        record.pendingAction === actionFilter;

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

  // Compact pagination
  const getPageNumbers = (): (number | string)[] => {
    if (totalPages <= 5) {
      return Array.from(
        { length: totalPages },
        (_, index) => index + 1
      );
    }

    const pages = new Set<number>([1, totalPages]);

    for (
      let number = Math.max(1, currentPage - 1);
      number <= Math.min(totalPages, currentPage + 1);
      number++
    ) {
      pages.add(number);
    }

    if (currentPage <= 3) {
      for (let number = 1; number <= 4; number++) {
        pages.add(number);
      }
    }

    if (currentPage >= totalPages - 2) {
      for (
        let number = totalPages - 3;
        number <= totalPages;
        number++
      ) {
        pages.add(number);
      }
    }

    const sorted = [...pages].sort((a, b) => a - b);

    const result: (number | string)[] = [];

    sorted.forEach((number, index) => {
      if (index > 0) {
        const previous = sorted[index - 1];

        if (number - previous === 2) {
          result.push(previous + 1);
        } else if (number - previous > 2) {
          result.push("...");
        }
      }

      result.push(number);
    });

    return result;
  };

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

  // Select status
  const changeStatus = (status: VPEStatus | null) => {
    onStatusChange(status);
    setPage(1);
    setOpenFilter(null);
  };

  // Select pending action
  const changeAction = (action: string) => {
    setActionFilter(action);
    setPage(1);
    setOpenFilter(null);
  };

  // Dropdown options
  const options =
    openFilter === "status"
      ? ["All Statuses", ...approverStatuses]
      : openFilter === "action"
        ? ["All Actions", ...availableActions]
        : [];

  return (
    <section className="approver-table-section">
      <div className="vms-table-container">
        <div className="vms-table-wrapper">
          <table className="vms-table approver-table">
            <colgroup>
              <col style={{ width: "150px" }} />
              <col style={{ width: "300px" }} />
              <col style={{ width: "220px" }} />
              <col style={{ width: "180px" }} />
              <col style={{ width: "200px" }} />
              <col style={{ width: "130px" }} />
              <col style={{ width: "120px" }} />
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
                  <div className="approver-filter-header">
                    <span>VPE Status</span>

                    <button
                      ref={statusButtonRef}
                      type="button"
                      className={`approver-filter-button ${
                        selectedStatus !== null || openFilter === "status"
                          ? "vms-filter-active"
                          : ""
                      }`}
                      aria-label="Filter VPE status"
                      aria-expanded={openFilter === "status"}
                      aria-haspopup="true"
                      onClick={(event) =>
                        toggleFilter(
                          "status",
                          event.currentTarget
                        )
                      }
                    >
                      <Icon name="filter" />
                    </button>
                  </div>
                </th>

                <th>
                  <div className="approver-filter-header">
                    <span>Pending Action</span>

                    <button
                      ref={actionButtonRef}
                      type="button"
                      className={`approver-filter-button ${
                        actionFilter !== "" || openFilter === "action"
                          ? "vms-filter-active"
                          : ""
                      }`}
                      aria-label="Filter pending action"
                      aria-expanded={openFilter === "action"}
                      aria-haspopup="true"
                      onClick={(event) =>
                        toggleFilter(
                          "action",
                          event.currentTarget
                        )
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
                  <td className="approver-po-number">
                    {record.poLaNo}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="approver-description-link"
                      onClick={() =>
                        record.canApprove
                          ? onOpenApproval(record)
                          : onView(record)
                      }
                    >
                      {record.description}
                    </button>
                  </td>

                  <td>{record.vendor}</td>

                  <td>
                    <span
                      className={`approver-status-badge ${
                        statusClasses[record.status]
                      }`}
                    >
                      {record.status}
                    </span>
                  </td>

                  <td>
                    {record.pendingAction ? (
                      <div className="approver-pending-cell">
                        <strong>
                          {record.pendingAction}
                        </strong>

                        <span>
                          {record.pendingActionBy ??
                            "Unassigned"}
                        </span>
                      </div>
                    ) : (
                      "—"
                    )}
                  </td>

                  <td>
                    {record.score === null ? (
                      "—"
                    ) : record.status === "Completed" ? (
                      <div className="approver-score">
                        <span
                          className={`approver-grade approver-grade-${getGrade(
                            record.score
                          ).toLowerCase()}`}
                        >
                          {getGrade(record.score)}
                        </span>

                        <strong>{record.score}%</strong>

                        <small>(A–H)</small>
                      </div>
                    ) : (
                      <div className="approver-score">
                        <strong>{record.score}%</strong>

                        <small>
                          ({record.scoreScope === "A-G"
                            ? "A–G only"
                            : "A–H"})
                        </small>
                      </div>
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
                        <Icon name="eye" />
                      </button>

                      {record.canApprove && (
                        <button
                          type="button"
                          className="vms-table-action"
                          title="Open Full VPE to Approve / Return"
                          aria-label={`Open approval for ${record.poLaNo}`}
                          onClick={() =>
                            onOpenApproval(record)
                          }
                        >
                          <Icon name="edit" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {visibleRecords.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="vms-table-empty"
                  >
                    No evaluations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="vms-table-pagination approver-pagination">
          <div className="approver-pagination-info">
            Showing{" "}
            <strong>
              {filteredRecords.length === 0
                ? 0
                : startIndex + 1}
              –
              {Math.min(
                startIndex + rowsPerPage,
                filteredRecords.length
              )}
            </strong>{" "}
            of <strong>{filteredRecords.length}</strong>{" "}
            evaluations
          </div>

          <div className="vms-pagination-buttons">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() =>
                setPage(currentPage - 1)
              }
            >
              ‹ Prev
            </button>

            {getPageNumbers().map((number, index) =>
              typeof number === "string" ? (
                <span
                  key={`ellipsis-${index}`}
                  className="vms-pagination-ellipsis"
                >
                  ...
                </span>
              ) : (
                <button
                  key={number}
                  type="button"
                  className={
                    currentPage === number
                      ? "active"
                      : ""
                  }
                  aria-current={
                    currentPage === number
                      ? "page"
                      : undefined
                  }
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              )
            )}

                        <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() =>
                setPage(currentPage + 1)
              }
            >
              Next ›
            </button>
          </div>

          {/* Rows per page */}
          <label className="vms-rows-selector">
            Rows per page:

            <select
              value={rowsPerPage}
              onChange={(event) => {
                setRowsPerPage(
                  Number(event.target.value) as
                    | 10
                    | 15
                    | 25
                    | 50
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

      {/* Floating filter */}
      {openFilter &&
        createPortal(
          <div
            ref={dropdownRef}
            className="approver-filter-dropdown"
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
                  className={
                    isSelected ? "selected" : ""
                  }
                  aria-pressed={isSelected}
                  onClick={() => {
                    if (openFilter === "status") {
                      changeStatus(
                        index === 0
                          ? null
                          : (option as VPEStatus)
                      );
                    } else {
                      changeAction(
                        index === 0 ? "" : option
                      );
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