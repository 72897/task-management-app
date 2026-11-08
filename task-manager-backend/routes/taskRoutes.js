const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Task = require("../models/Task");

// Bad input is the client's fault, anything else is ours
const statusFor = (error) =>
  ["ValidationError", "CastError"].includes(error.name) ? 400 : 500;

// Get all tasks
router.get("/", async (req, res) => {
  try {
    const tasks = await Task.find();
    res.json(tasks);
  } catch (error) {
    res.status(statusFor(error)).json({ message: error.message });
  }
});

// Remove every finished task
router.delete("/completed", async (req, res) => {
  try {
    const { deletedCount } = await Task.deleteMany({ completed: true });
    res.json({ deletedCount });
  } catch (error) {
    res.status(statusFor(error)).json({ message: error.message });
  }
});

// Create a new task
router.post("/", async (req, res) => {
  try {
    if (!req.body.title?.trim()) {
      return res.status(400).json({ message: "Title is req." });
    }

    const task = new Task({
      title: req.body.title.trim(),
      completed: req.body.completed || false,
      priority: req.body.priority,
      dueDate: req.body.dueDate || null,
    });

    await task.save();
    res.status(201).json(task);
  } catch (error) {
    res.status(statusFor(error)).json({ message: error.message });
  }
});

// Update a task
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid Task ID" });
    }

    const updates = {};
    for (const field of ["title", "completed", "priority", "dueDate"]) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (updates.dueDate === "") updates.dueDate = null;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: "after", runValidators: true }
    );

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    res.json(task);
  } catch (error) {
    res.status(statusFor(error)).json({ message: error.message });
  }
});

// Delete a task
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid Task ID" });
    }

    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.json({ message: "Task deleted" });
  } catch (error) {
    res.status(statusFor(error)).json({ message: error.message });
  }
});

//complete a task
router.put("/:id/toggle", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid Task ID" });
    }

    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    task.completed = !task.completed;
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(statusFor(error)).json({ message: error.message });
  }
});

module.exports = router;
