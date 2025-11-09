const express = require("express");
const router = express.Router();
const Leave = require("../models/Leave");

// Apply for leave
router.post("/apply", async (req, res) => {
  try {
    const { userId, startDate, endDate, reason, leaveType } = req.body;

    if (!userId || !startDate || !endDate || !reason || !leaveType) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const newLeave = new Leave({
      userId,
      leaveType,
      fromDate: startDate,
      toDate: endDate,
      reason,
      status: "Pending",
    });

    await newLeave.save();
    res.status(201).json({ message: "Leave applied successfully", newLeave });
  } catch (err) {
    console.error("Error applying leave:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// Get leave history for a user
router.get("/history/:userId", async (req, res) => {
  try {
    const { userId } = req.params;
    const leaves = await Leave.find({ userId }).sort({ createdAt: -1 });
    res.status(200).json(leaves);
  } catch (err) {
    console.error("Error fetching leave history:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
