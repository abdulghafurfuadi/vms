"use client";

import { useMemo, useState } from "react";
import "./admin.css";

type AdminTab = "users" | "departments";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  department: string;
  role: "Requestor" | "VMD" | "Approver";
}

type UserForm = Omit<UserRecord, "id">;

const initialDepartments = [
  "Finance",
  "Human Capital",
  "Information Technology",
  "Operations",
  "Procurement",
];

const initialUsers: UserRecord[] = [
  {
    id: "1",
    name: "Demo User A",
    email: "user.a@example.com",
    department: "Procurement",
    role: "Requestor",
  },
  {
    id: "2",
    name: "Demo User B",
    email: "user.b@example.com",
    department: "Finance",
    role: "Approver",
  },
  {
    id: "3",
    name: "Demo User C",
    email: "user.c@example.com",
    department: "Information Technology",
    role: "VMD",
  },
];

const emptyForm: UserForm = {
  name: "",
  email: "",
  department: "",
  role: "Requestor",
};

export default function AdminPage() {
  const [activeTab, setActiveTab] =
    useState<AdminTab>("users");

  const [users, setUsers] =
    useState<UserRecord[]>(initialUsers);

  const [departments, setDepartments] =
    useState<string[]>(initialDepartments);

  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] =
    useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] =
    useState<string | null>(null);

  const [form, setForm] =
    useState<UserForm>(emptyForm);

  const [newDepartment, setNewDepartment] =
    useState("");

  const [message, setMessage] = useState("");

  // Filter users
  const filteredUsers = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(keyword) ||
        user.email.toLowerCase().includes(keyword) ||
        user.department.toLowerCase().includes(keyword);

      const matchesDepartment =
        !departmentFilter ||
        user.department === departmentFilter;

      return matchesSearch && matchesDepartment;
    });
  }, [users, search, departmentFilter]);

  // Open add user form
  const addUser = () => {
    setEditingId(null);

    setForm({
      ...emptyForm,
      department: departments[0] ?? "",
    });

    setShowForm(true);
    setMessage("");
  };

  // Open edit user form
  const editUser = (user: UserRecord) => {
    setEditingId(user.id);

    setForm({
      name: user.name,
      email: user.email,
      department: user.department,
      role: user.role,
    });

    setShowForm(true);
    setMessage("");
  };

  // Save user
  const saveUser = (event: React.FormEvent) => {
    event.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();

    if (!name || !email || !form.department) {
      setMessage("Please complete all required fields.");
      return;
    }

    const duplicateEmail = users.some(
      (user) =>
        user.email.toLowerCase() === email &&
        user.id !== editingId
    );

    if (duplicateEmail) {
      setMessage("This email address is already registered.");
      return;
    }

    if (editingId) {
      setUsers((previous) =>
        previous.map((user) =>
          user.id === editingId
            ? {
                ...user,
                name,
                email,
                department: form.department,
                role: form.role,
              }
            : user
        )
      );

      setMessage("User updated successfully.");
    } else {
      setUsers((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          name,
          email,
          department: form.department,
          role: form.role,
        },
      ]);

      setMessage("User added successfully.");
    }

    setShowForm(false);
    setEditingId(null);
  };

  // Delete user
  const deleteUser = (user: UserRecord) => {
    const confirmed = window.confirm(
      `Delete ${user.name} from the user directory?`
    );

    if (!confirmed) return;

    setUsers((previous) =>
      previous.filter((item) => item.id !== user.id)
    );

    setMessage("User deleted successfully.");
  };

  // Add department
  const addDepartment = (event: React.FormEvent) => {
    event.preventDefault();

    const name = newDepartment.trim();

    if (!name) {
      setMessage("Enter a department name.");
      return;
    }

    if (
      departments.some(
        (department) =>
          department.toLowerCase() === name.toLowerCase()
      )
    ) {
      setMessage("This department already exists.");
      return;
    }

    setDepartments((previous) => [...previous, name].sort());
    setNewDepartment("");
    setMessage("Department added successfully.");
  };

  // Rename department
  const renameDepartment = (oldName: string) => {
    const input = window.prompt(
      "Enter the new department name:",
      oldName
    );

    if (input === null) return;

    const name = input.trim();

    if (!name) {
      setMessage("Department name cannot be empty.");
      return;
    }

    if (
      departments.some(
        (department) =>
          department !== oldName &&
          department.toLowerCase() === name.toLowerCase()
      )
    ) {
      setMessage("This department already exists.");
      return;
    }

    setDepartments((previous) =>
      previous
        .map((department) =>
          department === oldName ? name : department
        )
        .sort()
    );

    setUsers((previous) =>
      previous.map((user) =>
        user.department === oldName
          ? { ...user, department: name }
          : user
      )
    );

    setDepartmentFilter((previous) =>
      previous === oldName ? name : previous
    );

    setForm((previous) =>
      previous.department === oldName
        ? { ...previous, department: name }
        : previous
    );

    setMessage("Department renamed successfully.");
  };

  // Delete department
  const deleteDepartment = (name: string) => {
    const assigned = users.some(
      (user) => user.department === name
    );

    if (assigned) {
      setMessage(
        "This department is assigned to users and cannot be deleted."
      );
      return;
    }

    if (!window.confirm(`Delete department "${name}"?`)) {
      return;
    }

    setDepartments((previous) =>
      previous.filter((department) => department !== name)
    );

    setDepartmentFilter((previous) =>
      previous === name ? "" : previous
    );

    setMessage("Department deleted successfully.");
  };

  return (
    <main className="admin-page">

      {/* Page heading */}
      <div className="admin-heading">
        <div>
          <h1>Admin Panel</h1>
          <p>
            Manage VMS users and department settings.
          </p>
        </div>

        <span className="admin-access-badge">
          VMD Administration
        </span>
      </div>

      {/* Navigation tabs */}
      <div className="admin-tabs">
        <button
          type="button"
          className={activeTab === "users" ? "active" : ""}
          onClick={() => {
            setActiveTab("users");
            setMessage("");
          }}
        >
          User Management
        </button>

        <button
          type="button"
          className={
            activeTab === "departments" ? "active" : ""
          }
          onClick={() => {
            setActiveTab("departments");
            setMessage("");
          }}
        >
          Department Settings
        </button>
      </div>

      {message && (
        <div className="admin-message" role="status">
          {message}
        </div>
      )}

      {/* User management */}
      {activeTab === "users" && (
        <section className="admin-card">

          <div className="admin-section-heading">
            <div>
              <h2>User Directory</h2>
              <p>{users.length} registered users</p>
            </div>

            <button
              type="button"
              className="admin-primary-button"
              onClick={addUser}
            >
              + Add New User
            </button>
          </div>

          {/* Search and filter */}
          <div className="admin-filters">
            <input
              type="search"
              placeholder="Search users..."
              aria-label="Search users"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
            />

            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(event) =>
                setDepartmentFilter(event.target.value)
              }
            >
              <option value="">All Departments</option>

              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </div>

          {/* User table */}
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.department}</td>
                    <td>
                      <span className="admin-role-badge">
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <div className="admin-row-actions">
                        <button
                          type="button"
                          onClick={() => editUser(user)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          className="admin-delete-button"
                          onClick={() => deleteUser(user)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="admin-empty">
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Department settings */}
      {activeTab === "departments" && (
        <section className="admin-card">

          <div className="admin-section-heading">
            <div>
              <h2>Department Settings</h2>
              <p>Manage department dropdown choices.</p>
            </div>
          </div>

          <form
            className="admin-department-form"
            onSubmit={addDepartment}
          >
            <input
              type="text"
              placeholder="New department name"
              aria-label="New department name"
              value={newDepartment}
              onChange={(event) =>
                setNewDepartment(event.target.value)
              }
            />

            <button
              type="submit"
              className="admin-primary-button"
            >
              + Add Department
            </button>
          </form>

          <div className="admin-department-list">
            {departments.map((department) => (
              <div
                key={department}
                className="admin-department-item"
              >
                <span>{department}</span>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    onClick={() =>
                      renameDepartment(department)
                    }
                  >
                    Rename
                  </button>

                  <button
                    type="button"
                    className="admin-delete-button"
                    onClick={() =>
                      deleteDepartment(department)
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* User form modal */}
      {showForm && (
        <div className="admin-modal-overlay">
          <form
            className="admin-modal"
            onSubmit={saveUser}
            role="dialog"
            aria-modal="true"
            aria-labelledby="admin-form-title"
          >
            <h2 id="admin-form-title">
              {editingId ? "Edit User" : "Add New User"}
            </h2>

            <label>
              Full Name
              <input
                required
                value={form.name}
                onChange={(event) =>
                  setForm({
                    ...form,
                    name: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Email Address
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm({
                    ...form,
                    email: event.target.value,
                  })
                }
              />
            </label>

            <label>
              Department
              <select
                required
                value={form.department}
                onChange={(event) =>
                  setForm({
                    ...form,
                    department: event.target.value,
                  })
                }
              >
                <option value="">Select Department</option>

                {departments.map((department) => (
                  <option
                    key={department}
                    value={department}
                  >
                    {department}
                  </option>
                ))}
              </select>
            </label>

            <label>
              System Role
              <select
                value={form.role}
                onChange={(event) =>
                  setForm({
                    ...form,
                    role: event.target.value as UserForm["role"],
                  })
                }
              >
                <option value="Requestor">Requestor</option>
                <option value="VMD">VMD</option>
                <option value="Approver">Approver</option>
              </select>
            </label>

            <div className="admin-modal-actions">
              <button
                type="button"
                className="admin-secondary-button"
                onClick={() => {
                  setShowForm(false);
                  setMessage("");
                }}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="admin-primary-button"
              >
                {editingId ? "Save Changes" : "Add User"}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}