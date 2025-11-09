import React, { useEffect, useState } from "react";
import axios from "axios";
import jwtDecode from "jwt-decode";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import "./AdminDashboard.css";

// ✅ Import Recharts for analytics
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
} from "recharts";

const AdminDashboard = () => {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState("");
  const [selectedUserName, setSelectedUserName] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [status, setStatus] = useState("Present");
  const [attendance, setAttendance] = useState([]);
  const [showAttendance, setShowAttendance] = useState(false);
  const [analyticsData, setAnalyticsData] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      navigate("/login");
      return;
    }

const user = jwtDecode(token);
    if (user.role !== "admin") {
      alert("Access denied. Admins only.");
      return navigate("/");
    }

    fetchUsers();
  }, [navigate]);

  // ✅ Fetch all users
  const fetchUsers = () => {
    axios
      .get("http://localhost:5000/api/admin/users", {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then(({ data }) => setUsers(data))
      .catch((err) => console.error("Error fetching users:", err));
  };

  // ✅ Delete a user
  const deleteUser = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${userId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      });
      alert("User and their attendance records deleted successfully!");
      fetchUsers();
    } catch (error) {
      console.error("Error deleting user:", error.response?.data);
      alert("Failed to delete user.");
    }
  };

  // ✅ Change user role
  const changeUserRole = async (userId, newRole) => {
    try {
      await axios.put(
        `http://localhost:5000/api/admin/users/${userId}/role`,
        { role: newRole },
        {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
      );
      alert(`User role updated to ${newRole}!`);
      fetchUsers();
    } catch (error) {
      console.error("Error updating role:", error.response?.data);
      alert("Failed to update role.");
    }
  };

  // ✅ Add attendance
  const addAttendance = async () => {
    try {
      await axios.post(
        "http://localhost:5000/api/admin/attendance",
        {
          userId: selectedUser,
          date: selectedDate.toISOString().split("T")[0],
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
            "Content-Type": "application/json",
          },
        }
      );
      alert("Attendance saved!");
      fetchAllAttendance(); // refresh analytics
    } catch (error) {
      console.error("Error saving attendance:", error.response?.data);
      alert("Failed to save attendance");
    }
  };

  // ✅ Fetch attendance of selected user
  const fetchAllAttendance = () => {
    axios
      .get("http://localhost:5000/api/admin/attendance/all", {
        params: { userId: selectedUser },
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
      .then(({ data }) => {
        setAttendance(data);
        setShowAttendance(true);
        generateAnalytics(data);
      })
      .catch((err) => {
        console.error("Error fetching attendance:", err.response?.data);
        alert("Failed to fetch attendance records");
      });
  };

  // ✅ Delete attendance record
  const deleteAttendance = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/api/admin/attendance/${id}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      alert("Attendance deleted!");
      fetchAllAttendance();
    } catch (error) {
      console.error("Error deleting attendance:", error.response?.data);
    }
  };

  // ✅ Generate Pie & Bar chart data
  const generateAnalytics = (records) => {
    const counts = { Present: 0, Absent: 0, Leave: 0 };
    records.forEach((r) => (counts[r.status] = (counts[r.status] || 0) + 1));
    const chartData = Object.keys(counts).map((key) => ({
      name: key,
      value: counts[key],
    }));
    setAnalyticsData(chartData);
  };

  const COLORS = ["#00C49F", "#FF8042", "#0088FE"];

  return (
    <div className="admin-container">
      <div className="admin-dashboard">
        {/* ================== Users Section ================== */}
        <h3>Manage Users</h3>
        {users && (
          <ul className="user-list">
            {users.length === 0 ? (
              <li className="no-records">No users found!</li>
            ) : (
              users.map((user) => (
                <li key={user._id} className="user-item">
                  <span className="user-name">{user.name}</span>
                  <span className="user-email">{user.email}</span>
                  <select
                    value={user.role}
                    onChange={(e) =>
                      changeUserRole(user._id, e.target.value)
                    }
                    className="input-select"
                  >
                    <option value="employee">Employee</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button
                    className="btn-delete"
                    onClick={() => deleteUser(user._id)}
                  >
                    Delete
                  </button>
                </li>
              ))
            )}
          </ul>
        )}
        
{/* ================== Attendance Section ================== */}
<div
  style={{
    backgroundColor: "#083053ff", // 💠 light blue background (change color as you like)
    padding: "20px",
    borderRadius: "12px",
    boxShadow: "0 0 10px rgba(0,0,0,0.1)",
    marginTop: "20px",
  }}
>
  <h3>Manage Attendance</h3>
  <div className="form-group">
    <select
      className="input-select"
      onChange={(e) => {
        const selectedId = e.target.value;
        setSelectedUser(selectedId);

        const user = users.find((user) => user._id === selectedId);
        setSelectedUserName(user ? user.name : "");

        setAttendance([]);
        setShowAttendance(false);
      }}
    >
      <option value="">Select User</option>
      {users.map((user) => (
        <option key={user._id} value={user._id}>
          {user.name}
        </option>
      ))}
    </select>

    <DatePicker
      selected={selectedDate}
      onChange={(date) => setSelectedDate(date)}
      dateFormat="yyyy MMMM dd"
      className="input-select"
    />

    <select
      className="input-select"
      onChange={(e) => setStatus(e.target.value)}
    >
      <option value="Present">Present</option>
      <option value="Absent">Absent</option>
      <option value="Leave">Leave</option>
    </select>
  </div>

  <div className="form-group-btn">
    <button className="btn-fetch" onClick={addAttendance}>
      Save Attendance
    </button>
    <button className="btn-fetch" onClick={fetchAllAttendance}>
      View Attendance
    </button>
  </div>
</div>

        {/* ================== Attendance Records ================== */}
        <h3 className="attendance-heading">
          All Attendance Records for {selectedUserName || "Selected User"}
        </h3>

        {showAttendance && (
          <>
            <ul className="attendance-list">
              {attendance.length === 0 ? (
                <li className="no-records">No attendance records found!</li>
              ) : (
                attendance.map((record) => (
                  <li key={record._id}>
                    {record.date} - {record.status}{" "}
                    <button
                      className="btn-delete"
                      onClick={() => deleteAttendance(record._id)}
                    >
                      Delete
                    </button>
                  </li>
                ))
              )}
            </ul>

            {/* ================== Analytics Section ================== */}
            <div className="analytics-section">
              <h3>Attendance Analytics</h3>

              {/* PIE CHART */}
              <div className="chart-container">
                <h4>Attendance Distribution</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                      label
                    >
                      {analyticsData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* BAR CHART */}
              <div className="chart-container">
                <h4>Status Count Comparison</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={analyticsData}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="value" fill="#00C49F" barSize={60} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* LINE CHART */}
              <div className="chart-container">
                <h4>Attendance Trend (Over Time)</h4>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart
                    data={attendance.map((record) => ({
                      date: record.date,
                      Present: record.status === "Present" ? 1 : 0,
                      Absent: record.status === "Absent" ? 1 : 0,
                      Leave: record.status === "Leave" ? 1 : 0,
                    }))}
                    margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="Present"
                      stroke="#00C49F"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="Absent"
                      stroke="#FF8042"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="Leave"
                      stroke="#0088FE"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
