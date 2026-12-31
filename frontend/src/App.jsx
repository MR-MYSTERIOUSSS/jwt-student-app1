import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = (
    import.meta.env.VITE_API_URL || "https://jwt-student-app2-ryxm.onrender.com/api"
).replace(/\/+$/, "");

function App() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [token, setToken] = useState(localStorage.getItem("token") || "");
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [search, setSearch] = useState("");
    const [notice, setNotice] = useState(null);
    const [duplicateStudent, setDuplicateStudent] = useState(null);

    useEffect(() => {
        if (!duplicateStudent) return undefined;

        const closeOnEscape = (event) => {
            if (event.key === "Escape") setDuplicateStudent(null);
        };

        window.addEventListener("keydown", closeOnEscape);
        return () => window.removeEventListener("keydown", closeOnEscape);
    }, [duplicateStudent]);

    useEffect(() => {
        if (!token) return undefined;

        let isCurrent = true;

        axios.get(`${API}/students`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(response => {
            if (isCurrent) setStudents(response.data.students);
        }).catch(error => {
            if (isCurrent) {
                setNotice({
                    type: "error",
                    text: error.response?.data?.message || "Unable to fetch students"
                });
            }
        });

        return () => {
            isCurrent = false;
        };
    }, [token]);

    const filteredStudents = useMemo(() => {
        const query = search.trim().toLocaleLowerCase();
        if (!query) return students;
        return students.filter(student =>
            `${student.name} ${student.course} ${student.id}`
                .toLocaleLowerCase()
                .includes(query)
        );
    }, [search, students]);

    const courseCount = useMemo(
        () => new Set(students.map(student => student.course)).size,
        [students]
    );

    const handleLogin = async (event) => {
        event.preventDefault();

        try {
            const response = await axios.post(`${API}/login`, { username, password });
            localStorage.setItem("token", response.data.token);
            setToken(response.data.token);
            setPassword("");
            setNotice({ type: "success", text: "Welcome back. You’re signed in securely." });
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || "Login failed"
            });
        }
    };

    const fetchStudents = async () => {
        try {
            const response = await axios.get(`${API}/students`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setStudents(response.data.students);
            setNotice({ type: "success", text: "Student records are up to date." });
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || "Unable to fetch students"
            });
        }
    };

    const addStudent = async (event) => {
        event.preventDefault();
        const student = { name: name.trim(), course: course.trim() };

        try {
            await axios.post(`${API}/students`, student, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setName("");
            setCourse("");
            setNotice({ type: "success", text: "Student added to your records." });
            await fetchStudents();
        } catch (error) {
            if (error.response?.status === 409) {
                setNotice(null);
                setDuplicateStudent({
                    ...student,
                    message: error.response.data?.message
                        || "This student is already in your records."
                });
                return;
            }

            setNotice({
                type: "error",
                text: error.response?.data?.message || "Unable to add student"
            });
        }
    };

    const deleteStudent = async (id) => {
        try {
            await axios.delete(`${API}/students/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await fetchStudents();
            setNotice({ type: "success", text: "Student removed from your records." });
        } catch (error) {
            setNotice({
                type: "error",
                text: error.response?.data?.message || "Delete failed"
            });
        }
    };

    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setNotice(null);
    };

    return (
        <div className={token ? "app-shell dashboard-shell" : "app-shell login-shell"}>
            {!token ? (
                <main className="login-layout">
                    <section className="welcome-panel">
                        <a className="brand brand-light" href="/" aria-label="Campus home">
                            <span className="brand-mark">C</span>
                            <span>campus<span className="brand-dot">.</span></span>
                        </a>
                        <div className="welcome-copy">
                            <span className="eyebrow eyebrow-light">A better way to stay on track</span>
                            <h1>Make room for every student’s next big thing.</h1>
                            <p>
                                A calm, secure space to keep student records organized
                                and your team moving forward.
                            </p>
                        </div>
                        <div className="welcome-art" aria-hidden="true">
                            <div className="art-orbit orbit-one" />
                            <div className="art-orbit orbit-two" />
                            <div className="art-card art-card-back">
                                <span className="art-card-line" />
                                <span className="art-card-line short" />
                                <span className="art-card-avatar" />
                            </div>
                            <div className="art-card art-card-front">
                                <span className="art-card-avatar avatar-coral" />
                                <span className="art-card-line" />
                                <span className="art-card-line short" />
                                <span className="art-card-pill">STUDENT PROFILE</span>
                            </div>
                            <span className="art-spark spark-one">✳</span>
                            <span className="art-spark spark-two">✦</span>
                        </div>
                        <div className="welcome-footer">
                            <span className="online-dot" />
                            Your student workspace, all in one place
                        </div>
                    </section>

                    <section className="login-side">
                        <div className="login-card">
                            <div className="login-card-icon" aria-hidden="true">↗</div>
                            <span className="eyebrow">WELCOME BACK</span>
                            <h2>Sign in to Campus</h2>
                            <p className="muted-copy">Pick up right where you left off.</p>

                            {notice && (
                                <div className={`notice notice-${notice.type}`} role="status">
                                    {notice.text}
                                </div>
                            )}

                            <form onSubmit={handleLogin} className="form-stack">
                                <label htmlFor="username">Username</label>
                                <input
                                    id="username"
                                    type="text"
                                    placeholder="Enter your username"
                                    value={username}
                                    onChange={event => setUsername(event.target.value)}
                                    autoComplete="username"
                                    required
                                />
                                <label htmlFor="password">Password</label>
                                <input
                                    id="password"
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={event => setPassword(event.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                                <button className="button button-primary button-full" type="submit">
                                    Sign in <span aria-hidden="true">→</span>
                                </button>
                            </form>
                            <div className="secure-note">
                                <span aria-hidden="true">⌑</span>
                                Protected with secure JWT authentication
                            </div>
                        </div>
                        <p className="login-caption">A little more organized, every day.</p>
                    </section>
                </main>
            ) : (
                <div className="dashboard-layout">
                    <aside className="sidebar">
                        <a className="brand" href="/" aria-label="Campus home">
                            <span className="brand-mark">C</span>
                            <span>campus<span className="brand-dot">.</span></span>
                        </a>
                        <div className="workspace-label">WORKSPACE</div>
                        <div className="workspace-card">
                            <span className="workspace-icon">S</span>
                            <span>
                                <strong>Student records</strong>
                                <small>Personal workspace</small>
                            </span>
                            <span className="workspace-chevron">⌄</span>
                        </div>
                        <div className="sidebar-section-label">MANAGE</div>
                        <nav className="sidebar-nav" aria-label="Main navigation">
                            <a className="nav-item nav-active" href="#students">
                                <span className="nav-icon">▦</span>
                                Students
                                <span className="nav-count">{students.length}</span>
                            </a>
                        </nav>
                        <div className="sidebar-spacer" />
                        <div className="sidebar-help">
                            <span className="help-icon">✳</span>
                            <strong>Keep it simple.</strong>
                            <p>Your student information is safely tucked away here.</p>
                        </div>
                        <button className="sidebar-logout" onClick={logout}>
                            <span aria-hidden="true">↪</span> Sign out
                        </button>
                    </aside>

                    <main className="dashboard-main" id="students">
                        <header className="topbar">
                            <div className="breadcrumb">
                                Workspace <span>/</span> <strong>Students</strong>
                            </div>
                            <div className="account-chip">
                                <span className="account-avatar">{(username || "U")[0].toUpperCase()}</span>
                                <span className="account-name">{username || "Account"}</span>
                                <span className="account-status" title="Signed in securely" />
                            </div>
                        </header>

                        <div className="page-content">
                            <section className="page-heading">
                                <div>
                                    <span className="eyebrow">YOUR CAMPUS, AT A GLANCE</span>
                                    <h1>Student records</h1>
                                    <p>Keep every student and course in good company.</p>
                                </div>
                                <button className="button button-quiet" onClick={fetchStudents}>
                                    <span className="refresh-icon" aria-hidden="true">↻</span>
                                    Refresh list
                                </button>
                            </section>

                            {notice && (
                                <div className={`notice dashboard-notice notice-${notice.type}`} role="status">
                                    <span>{notice.text}</span>
                                    <button onClick={() => setNotice(null)} aria-label="Dismiss message">×</button>
                                </div>
                            )}

                            <section className="stats-grid" aria-label="Student record summary">
                                <article className="stat-card">
                                    <span className="stat-icon icon-peach">♧</span>
                                    <span className="stat-label">TOTAL STUDENTS</span>
                                    <strong className="stat-value">{students.length}</strong>
                                    <span className="stat-foot">Students in your workspace</span>
                                </article>
                                <article className="stat-card">
                                    <span className="stat-icon icon-lilac">⌘</span>
                                    <span className="stat-label">COURSES</span>
                                    <strong className="stat-value">{courseCount}</strong>
                                    <span className="stat-foot">Unique courses represented</span>
                                </article>
                                <article className="stat-card stat-highlight">
                                    <div className="highlight-decoration" aria-hidden="true">✳</div>
                                    <span className="stat-label">A LITTLE REMINDER</span>
                                    <strong className="highlight-title">Every record tells a story.</strong>
                                    <span className="stat-foot">Keep yours up to date.</span>
                                </article>
                            </section>

                            <section className="content-grid">
                                <article className="panel add-panel">
                                    <div className="panel-heading">
                                        <div>
                                            <span className="panel-kicker">GET STARTED</span>
                                            <h2>Add a student</h2>
                                            <p>Bring a new student into your workspace.</p>
                                        </div>
                                        <span className="panel-heading-icon" aria-hidden="true">＋</span>
                                    </div>
                                    <form onSubmit={addStudent} className="form-stack add-student-form">
                                        <label htmlFor="student-name">Student name</label>
                                        <input
                                            id="student-name"
                                            placeholder="e.g. Alex Morgan"
                                            value={name}
                                            onChange={event => setName(event.target.value)}
                                            required
                                        />
                                        <label htmlFor="student-course">Course</label>
                                        <input
                                            id="student-course"
                                            placeholder="e.g. Computer Science"
                                            value={course}
                                            onChange={event => setCourse(event.target.value)}
                                            required
                                        />
                                        <button className="button button-primary button-full" type="submit">
                                            Add student <span aria-hidden="true">→</span>
                                        </button>
                                    </form>
                                    <div className="form-footnote">
                                        <span aria-hidden="true">⌑</span>
                                        Duplicate student and course entries are blocked.
                                    </div>
                                </article>

                                <article className="panel list-panel">
                                    <div className="list-heading">
                                        <div>
                                            <span className="panel-kicker">YOUR PEOPLE</span>
                                            <h2>All students <span className="heading-count">{students.length}</span></h2>
                                            <p>A home for your growing campus community.</p>
                                        </div>
                                        <label className="search-box">
                                            <span aria-hidden="true">⌕</span>
                                            <input
                                                type="search"
                                                placeholder="Search students"
                                                aria-label="Search students"
                                                value={search}
                                                onChange={event => setSearch(event.target.value)}
                                            />
                                        </label>
                                    </div>
                                    <div className="student-table-wrap">
                                        <table className="student-table">
                                            <thead>
                                                <tr>
                                                    <th scope="col">STUDENT</th>
                                                    <th scope="col">COURSE</th>
                                                    <th scope="col">ID</th>
                                                    <th scope="col"><span className="sr-only">Actions</span></th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {filteredStudents.map((student, index) => (
                                                    <tr key={student.id}>
                                                        <td>
                                                            <div className="student-cell">
                                                                <span className={`student-avatar avatar-${index % 4}`}>
                                                                    {student.name.charAt(0).toUpperCase()}
                                                                </span>
                                                                <strong>{student.name}</strong>
                                                            </div>
                                                        </td>
                                                        <td><span className="course-tag">{student.course}</span></td>
                                                        <td className="student-id">#{student.id}</td>
                                                        <td className="action-cell">
                                                            <button
                                                                className="delete-button"
                                                                onClick={() => deleteStudent(student.id)}
                                                                aria-label={`Delete ${student.name}`}
                                                                title={`Delete ${student.name}`}
                                                            >
                                                                <span aria-hidden="true">×</span>
                                                            </button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                        {filteredStudents.length === 0 && (
                                            <div className="empty-state">
                                                <span aria-hidden="true">{students.length ? "⌕" : "✳"}</span>
                                                <strong>{students.length ? "No students found" : "Your list is ready"}</strong>
                                                <p>{students.length
                                                    ? "Try another name, course, or ID."
                                                    : "Add your first student to get things rolling."}</p>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            </section>
                            <footer className="page-footer">
                                <span><span className="online-dot" /> All changes are synced to your workspace</span>
                                <span>Made for a brighter campus <span className="footer-heart">♥</span></span>
                            </footer>
                        </div>
                    </main>
                </div>
            )}

            {duplicateStudent && (
                <div
                    className="modal-backdrop"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) setDuplicateStudent(null);
                    }}
                >
                    <section
                        className="duplicate-modal"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="duplicate-title"
                        aria-describedby="duplicate-description"
                    >
                        <button
                            className="modal-close"
                            onClick={() => setDuplicateStudent(null)}
                            aria-label="Close duplicate warning"
                        >
                            ×
                        </button>
                        <div className="duplicate-icon" aria-hidden="true">!</div>
                        <span className="eyebrow">RECORD ALREADY EXISTS</span>
                        <h2 id="duplicate-title">Looks like we’ve met!</h2>
                        <p id="duplicate-description">{duplicateStudent.message}</p>
                        <div className="duplicate-record">
                            <span className="student-avatar avatar-0">
                                {duplicateStudent.name.charAt(0).toUpperCase()}
                            </span>
                            <span>
                                <strong>{duplicateStudent.name}</strong>
                                <small>{duplicateStudent.course}</small>
                            </span>
                        </div>
                        <button
                            className="button button-primary button-full"
                            onClick={() => setDuplicateStudent(null)}
                            autoFocus
                        >
                            Got it
                        </button>
                    </section>
                </div>
            )}
        </div>
    );
}

export default App;
