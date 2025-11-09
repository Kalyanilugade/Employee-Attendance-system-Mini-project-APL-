import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import jwtDecode from "jwt-decode";
import moment from "moment";
import "./Overview.css";

function Overview() {
  const [summary, setSummary] = useState({});
  const [attendanceDetails, setAttendanceDetails] = useState([]);
  const [selectedMonth, setSelectedMonth] = useState(moment().format("MM"));
  const [selectedYear, setSelectedYear] = useState(moment().format("YYYY"));
  const [loading, setLoading] = useState(true);
  const [leaveType, setLeaveType] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [reason, setReason] = useState("");
  const [leaveHistory, setLeaveHistory] = useState([]);
  const navigate = useNavigate();

  // Get userId from token
  const token = localStorage.getItem("token");
  if (!token) navigate("/login");
  const userId = token ? jwtDecode(token).id : null;

  useEffect(() => {
    if (!userId) return;

    const fetchAttendanceSummary = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          `http://localhost:5000/api/attendance/summary/${userId}`,
          { params: { year: selectedYear, month: selectedMonth } }
        );
        setSummary(data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching attendance summary:", err);
        setLoading(false);
        alert("Failed to fetch attendance summary");
      }
    };

    const fetchDailyAttendance = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(
          `http://localhost:5000/api/attendance/details/${userId}`,
          { params: { year: selectedYear, month: selectedMonth } }
        );
        setAttendanceDetails(data);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching daily attendance:", err);
        setLoading(false);
      }
    };

    const fetchLeaveHistory = async () => {
      try {
        const { data } = await axios.get(
          `http://localhost:5000/api/leave/history/${userId}`
        );
        setLeaveHistory(data);
      } catch (err) {
        console.error("Error fetching leave history:", err);
      }
    };

    fetchAttendanceSummary();
    fetchDailyAttendance();
    fetchLeaveHistory();
  }, [selectedMonth, selectedYear, userId]);

  // Get all days of the selected month
  const getAllDaysOfMonth = () => {
    const daysInMonth = moment(`${selectedYear}-${selectedMonth}`, "YYYY-MM").daysInMonth();
    return Array.from({ length: daysInMonth }, (_, index) => {
      const date = moment(`${selectedYear}-${selectedMonth}-${index + 1}`, "YYYY-MM-DD").format("YYYY-MM-DD");
      const record = attendanceDetails.find(att => moment(att.date).format("YYYY-MM-DD") === date);
      return { date, status: record ? record.status : "No Record" };
    });
  };

  // Handle leave application
  const handleApplyLeave = async (e) => {
    e.preventDefault();
    if (!leaveType || !startDate || !endDate || !reason) {
      alert("Please fill in all fields.");
      return;
    }

    try {
      await axios.post("http://localhost:5000/api/leave/apply", {
        userId,
        leaveType,
        startDate,
        endDate,
        reason,
      });

      alert("Leave applied successfully!");
      setLeaveType("");
      setStartDate("");
      setEndDate("");
      setReason("");

      // Refresh leave history
      const { data } = await axios.get(`http://localhost:5000/api/leave/history/${userId}`);
      setLeaveHistory(data);
    } catch (err) {
      console.error("Error applying leave:", err);
      alert("Failed to apply leave. Make sure the backend is running.");
    }
  };

  return (
    <div className="overview-container">
      {/* Month-Year Filters */}
      <div className="filter-container">
        <label>Year:</label>
        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)} className="input-select">
          {[2023, 2024, 2025].map((year) => <option key={year} value={year}>{year}</option>)}
        </select>

        <label>Month:</label>
        <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="input-select">
          {Array.from({ length: 12 }).map((_, index) => (
            <option key={index} value={String(index + 1).padStart(2, "0")}>
              {moment().month(index).format("MMMM")}
            </option>
          ))}
        </select>
      </div>

      {/* Attendance Summary */}
      {loading ? <p>Loading...</p> : (
        <table className="attendance-table">
          <thead>
            <tr>
              <th>Name</th><th>Email</th><th>Year</th><th>Month</th><th>Present</th><th>Absent</th><th>Leave</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{summary.userName}</td>
              <td>{summary.userEmail}</td>
              <td>{selectedYear}</td>
              <td>{moment(selectedMonth, "MM").format("MMMM")}</td>
              <td>{summary.presentDays || 0}</td>
              <td>{summary.absentDays || 0}</td>
              <td>{summary.leaveDays || 0}</td>
            </tr>
          </tbody>
        </table>
      )}

      {/* Attendance Details */}
      <div className="attendance-table-container">
        <div className="scrollable-table">
          <table className="attendance-detail-table">
            <thead><tr><th>Date</th><th>Status</th></tr></thead>
            <tbody>
              {getAllDaysOfMonth().map((record, index) => (
                <tr key={index}><td>{record.date}</td><td>{record.status}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave Application Form */}
      <div className="leave-form">
        <h3>Apply for Leave</h3>
        <form onSubmit={handleApplyLeave}>
          <label>Leave Type:</label>
          <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)}>
            <option value="">Select Type</option>
            <option value="Sick Leave">Sick Leave</option>
            <option value="Casual Leave">Casual Leave</option>
            <option value="Earned Leave">Earned Leave</option>
          </select>

          <label>Start Date:</label>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />

          <label>End Date:</label>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />

          <label>Reason:</label>
          <textarea rows="3" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Reason for leave" />

          <button type="submit" className="btn-apply">Submit Leave Request</button>
        </form>
      </div>

      {/* Leave History */}
      <div className="leave-history">
        <h3>Leave History</h3>
        <table className="leave-table">
          <thead>
            <tr><th>Type</th><th>Start</th><th>End</th><th>Reason</th><th>Status</th></tr>
          </thead>
          <tbody>
            {leaveHistory.map((leave) => (
              <tr key={leave._id}>
                <td>{leave.leaveType}</td>
                <td>{moment(leave.fromDate).format("YYYY-MM-DD")}</td>
                <td>{moment(leave.toDate).format("YYYY-MM-DD")}</td>
                <td>{leave.reason}</td>
                <td>{leave.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Overview;
