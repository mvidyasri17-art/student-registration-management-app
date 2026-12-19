import React, { useEffect, useMemo, useState } from "react";

const STORAGE_KEY = "studentos_students_v1";

const starterStudents = [
  { id: 1, name: "Aarav Sharma", rollNo: "CS001", department: "Computer Science", year: "III Year", email: "aarav@example.com", phone: "9876543210", joined: "2026-06-10" },
  { id: 2, name: "Meera Nair", rollNo: "IT014", department: "Information Technology", year: "II Year", email: "meera@example.com", phone: "9876543211", joined: "2026-06-12" },
  { id: 3, name: "Kabir Iyer", rollNo: "ECE021", department: "Electronics", year: "III Year", email: "kabir@example.com", phone: "9876543212", joined: "2026-06-15" }
];

const emptyForm = {
  name: "", rollNo: "", department: "Computer Science", year: "I Year",
  email: "", phone: ""
};

function readStudents() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : starterStudents;
  } catch {
    return starterStudents;
  }
}

function initials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map(part => part[0]?.toUpperCase()).join("") || "ST";
}

function App() {
  const [students, setStudents] = useState(readStudents);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("All departments");
  const [activePage, setActivePage] = useState("Overview");
  const [notice, setNotice] = useState("");
  const [errors, setErrors] = useState({});
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(""), 2800);
    return () => clearTimeout(timer);
  }, [notice]);

  const filteredStudents = useMemo(() => {
    const term = search.trim().toLowerCase();
    return students.filter(student => {
      const matchesSearch = !term || [student.name, student.rollNo, student.department, student.email]
        .some(value => value.toLowerCase().includes(term));
      const matchesDepartment = departmentFilter === "All departments" || student.department === departmentFilter;
      return matchesSearch && matchesDepartment;
    });
  }, [students, search, departmentFilter]);

  const departments = [...new Set(students.map(student => student.department))];
  const thisYear = new Date().getFullYear();
  const newThisYear = students.filter(student => new Date(student.joined).getFullYear() === thisYear).length;

  function updateField(event) {
    const { name, value } = event.target;
    setForm(current => ({ ...current, [name]: value }));
    setErrors(current => ({ ...current, [name]: "" }));
  }

  function validate() {
    const next = {};
    if (!form.name.trim()) next.name = "Please enter the student's full name.";
    else if (form.name.trim().length < 2) next.name = "Name must contain at least 2 characters.";
    if (!form.rollNo.trim()) next.rollNo = "Roll number is required.";
    else if (students.some(s => s.rollNo.toLowerCase() === form.rollNo.trim().toLowerCase() && s.id !== editingId)) {
      next.rollNo = "This roll number is already registered.";
    }
    if (!form.department) next.department = "Please select a department.";
    if (!form.email.trim()) next.email = "Email address is required.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email address.";
    if (!form.phone.trim()) next.phone = "Phone number is required.";
    else if (!/^[0-9]{10}$/.test(form.phone.trim())) next.phone = "Enter a valid 10-digit phone number.";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (!validate()) return;

    if (editingId !== null) {
      setStudents(current => current.map(student =>
        student.id === editingId ? { ...student, ...form, name: form.name.trim(), rollNo: form.rollNo.trim().toUpperCase(), email: form.email.trim() } : student
      ));
      setNotice("Student details updated successfully.");
    } else {
      const newStudent = {
        id: Date.now(),
        ...form,
        name: form.name.trim(),
        rollNo: form.rollNo.trim().toUpperCase(),
        email: form.email.trim(),
        joined: new Date().toISOString().slice(0, 10)
      };
      setStudents(current => [newStudent, ...current]);
      setNotice("New student registered successfully.");
    }
    resetForm();
    setActivePage("Students");
  }

  function resetForm() {
    setForm(emptyForm);
    setErrors({});
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(student) {
    const { name, rollNo, department, year, email, phone } = student;
    setForm({ name, rollNo, department, year, email, phone });
    setEditingId(student.id);
    setErrors({});
    setShowForm(true);
    setActivePage("Students");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function deleteStudent(id) {
    const student = students.find(item => item.id === id);
    if (!student) return;
    if (window.confirm(`Delete ${student.name}'s record? This cannot be undone.`)) {
      setStudents(current => current.filter(item => item.id !== id));
      setNotice("Student record deleted.");
    }
  }

  function openAddForm() {
    resetForm();
    setShowForm(true);
    setActivePage("Students");
  }

  function exportCSV() {
    const headers = ["Name", "Roll Number", "Department", "Year", "Email", "Phone", "Joined"];
    const rows = students.map(s => [s.name, s.rollNo, s.department, s.year, s.email, s.phone, s.joined]);
    const csv = [headers, ...rows].map(row => row.map(value => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "student-records.csv";
    link.click();
    URL.revokeObjectURL(url);
    setNotice("Student list exported as CSV.");
  }

  function clearAllStudents() {
    if (students.length && window.confirm("Delete every student record? This cannot be undone.")) {
      setStudents([]);
      setNotice("All student records have been cleared.");
    }
  }

  const isOverview = activePage === "Overview";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">S</div>
          <div><strong>STUDENT<span>OS</span></strong><small>MANAGEMENT SUITE</small></div>
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav className="side-nav">
          <button className={isOverview ? "nav-item active" : "nav-item"} onClick={() => { setActivePage("Overview"); setShowForm(false); }}>
            <span className="nav-icon">◫</span> Overview
          </button>
          <button className={!isOverview ? "nav-item active" : "nav-item"} onClick={() => { setActivePage("Students"); setShowForm(false); }}>
            <span className="nav-icon">♙</span> Students <span className="nav-count">{students.length}</span>
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="storage-card">
            <span className="storage-dot"></span>
            <div><strong>Local storage active</strong><small>Your data stays in this browser.</small></div>
          </div>
          <div className="profile">
            <div className="profile-avatar">VM</div>
            <div><strong>Workspace Admin</strong><small>Administrator</small></div>
            <span className="profile-more">•••</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <div className="eyebrow">ACADEMIC MANAGEMENT / 2026</div>
            <h1>{isOverview ? "Overview" : "Student directory"}</h1>
            <p>{isOverview ? "A clear view of your student community." : "Manage registrations and student information."}</p>
          </div>
          <div className="top-actions">
            <span className="date-chip">◷ &nbsp; {new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
            <button className="primary-button" onClick={openAddForm}>＋ <span>Add student</span></button>
          </div>
        </header>

        {notice && <div className="toast" role="status">✓ &nbsp; {notice}</div>}

        {isOverview ? (
          <>
            <section className="welcome-panel">
              <div className="welcome-copy">
                <span className="gold-kicker">YOUR CAMPUS AT A GLANCE</span>
                <h2>Good work starts<br />with <em>great organisation.</em></h2>
                <p>Keep student information organised, accessible and up to date — all in one place.</p>
                <button className="text-button" onClick={() => setActivePage("Students")}>Explore student directory <span>↗</span></button>
              </div>
              <div className="welcome-art" aria-hidden="true">
                <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
                <div className="art-core"><span>✦</span><small>STUDENT<br/>SUCCESS</small></div>
                <div className="art-caption">EST. 2026 <span>•</span> LEARN / GROW / LEAD</div>
              </div>
            </section>

            <section className="stats-grid">
              <StatCard label="TOTAL STUDENTS" value={students.length} note="All registered records" icon="♙" />
              <StatCard label="NEW THIS YEAR" value={newThisYear} note="Registrations in 2026" icon="↗" />
              <StatCard label="DEPARTMENTS" value={departments.length} note="Departments represented" icon="▦" />
              <StatCard label="RECORD STATUS" value="Active" note="Saved in this browser" icon="✓" status />
            </section>

            <section className="section-heading">
              <div><span className="gold-kicker">RECENT ACTIVITY</span><h2>Recently registered</h2></div>
              <button className="subtle-button" onClick={() => setActivePage("Students")}>View all students <span>→</span></button>
            </section>
            <StudentTable students={students.slice(0, 5)} onEdit={startEdit} onDelete={deleteStudent} compact />
            <div className="bottom-note"><span>✦</span> Thoughtfully organised. Ready for what’s next.</div>
          </>
        ) : (
          <>
            {showForm && (
              <section className="form-panel">
                <div className="section-heading form-heading">
                  <div><span className="gold-kicker">{editingId ? "UPDATE RECORD" : "NEW REGISTRATION"}</span><h2>{editingId ? "Edit student details" : "Register a student"}</h2></div>
                  <button className="close-button" onClick={resetForm} aria-label="Close form">×</button>
                </div>
                <form onSubmit={handleSubmit} noValidate>
                  <div className="form-grid">
                    <FormField label="FULL NAME" name="name" value={form.name} onChange={updateField} error={errors.name} placeholder="e.g. Ananya Kumar" />
                    <FormField label="ROLL NUMBER" name="rollNo" value={form.rollNo} onChange={updateField} error={errors.rollNo} placeholder="e.g. CS025" />
                    <div className="field">
                      <label htmlFor="department">DEPARTMENT</label>
                      <select id="department" name="department" value={form.department} onChange={updateField}>
                        <option>Computer Science</option><option>Information Technology</option><option>Electronics</option><option>Mechanical</option><option>Civil</option><option>Electrical</option><option>Business Administration</option><option>Other</option>
                      </select>
                      {errors.department && <small className="error">{errors.department}</small>}
                    </div>
                    <div className="field">
                      <label htmlFor="year">YEAR OF STUDY</label>
                      <select id="year" name="year" value={form.year} onChange={updateField}>
                        <option>I Year</option><option>II Year</option><option>III Year</option><option>IV Year</option><option>V Year</option>
                      </select>
                    </div>
                    <FormField label="EMAIL ADDRESS" name="email" type="email" value={form.email} onChange={updateField} error={errors.email} placeholder="student@example.com" />
                    <FormField label="PHONE NUMBER" name="phone" value={form.phone} onChange={updateField} error={errors.phone} placeholder="10-digit mobile number" maxLength="10" />
                  </div>
                  <div className="form-footer">
                    <p><span className="required-star">*</span> All fields are required. Roll numbers must be unique.</p>
                    <div className="form-actions">
                      <button type="button" className="secondary-button" onClick={resetForm}>Cancel</button>
                      <button type="submit" className="primary-button">{editingId ? "Save changes" : "Register student"} <span>→</span></button>
                    </div>
                  </div>
                </form>
              </section>
            )}

            <section className="directory-toolbar">
              <div><span className="gold-kicker">ALL RECORDS</span><h2>Student directory <span className="count-pill">{students.length}</span></h2></div>
              <div className="toolbar-actions">
                <div className="search-box"><span>⌕</span><input aria-label="Search students" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search students..." /></div>
                <select className="filter-select" value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)} aria-label="Filter by department">
                  <option>All departments</option>
                  {departments.map(department => <option key={department}>{department}</option>)}
                </select>
                <button className="secondary-button export-button" onClick={exportCSV}>↓ Export CSV</button>
              </div>
            </section>
            <StudentTable students={filteredStudents} onEdit={startEdit} onDelete={deleteStudent} />
            <div className="directory-footer">
              <span>Showing <strong>{filteredStudents.length}</strong> of <strong>{students.length}</strong> students</span>
              <button className="danger-text" onClick={clearAllStudents}>Clear all records</button>
            </div>
          </>
        )}
        <footer className="app-footer"><span>STUDENTOS</span> &nbsp; · &nbsp; Student Registration & Management App <span className="footer-right">MADE FOR BETTER CAMPUS MANAGEMENT</span></footer>
      </main>
    </div>
  );
}

function StatCard({ label, value, note, icon, status }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><div className={status ? "stat-value status-value" : "stat-value"}>{value}</div><div className="stat-note">{status && <span className="live-dot"></span>}{note}</div></article>;
}

function FormField({ label, name, value, onChange, error, placeholder, type = "text", maxLength }) {
  return <div className="field"><label htmlFor={name}>{label}</label><input id={name} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} maxLength={maxLength} />{error && <small className="error">{error}</small>}</div>;
}

function StudentTable({ students, onEdit, onDelete, compact = false }) {
  if (!students.length) {
    return <div className="empty-state"><div className="empty-icon">♙</div><h3>No students found</h3><p>Try changing your search or add a new student record.</p></div>;
  }
  return (
    <div className="table-wrap">
      <table>
        <thead><tr><th>STUDENT</th><th>ROLL NUMBER</th><th>DEPARTMENT</th><th>YEAR</th><th>CONTACT</th><th className="action-head">ACTIONS</th></tr></thead>
        <tbody>
          {students.map(student => (
            <tr key={student.id}>
              <td><div className="student-cell"><div className="student-avatar">{initials(student.name)}</div><div><strong>{student.name}</strong><small>{student.email}</small></div></div></td>
              <td><span className="roll-number">{student.rollNo}</span></td>
              <td>{student.department}</td>
              <td><span className="year-tag">{student.year}</span></td>
              <td className="phone-cell">{student.phone}</td>
              <td><div className="row-actions"><button title="Edit student" aria-label={`Edit ${student.name}`} onClick={() => onEdit(student)}>✎</button><button title="Delete student" aria-label={`Delete ${student.name}`} className="delete-action" onClick={() => onDelete(student.id)}>⌫</button></div></td>
            </tr>
          ))}
        </tbody>
      </table>
      {compact && <div className="table-hint">Showing the latest registrations</div>}
    </div>
  );
}

export default App;
