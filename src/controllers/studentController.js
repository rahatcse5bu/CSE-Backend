const mongoose = require("mongoose");
const Student = require("../models/Student");

// Fields a user is not allowed to change directly through the update endpoint
const PROTECTED_FIELDS = [
  "password",
  "friends",
  "friendRequests",
  "sentRequests",
  "pokes",
  "_id",
];

// GET /api/students  -> supports ?bloodGroup=A+  &  ?search=&session=&q etc.
exports.getStudents = async (req, res, next) => {
  try {
    const { bloodGroup, session, district, search } = req.query;
    const filter = {};

    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (session) filter.session = session;
    if (district) filter.district = district;
    if (search) {
      const rx = new RegExp(search, "i");
      filter.$or = [
        { fname: rx },
        { lname: rx },
        { username: rx },
        { email: rx },
        { roll: rx },
      ];
    }

    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.json({ count: students.length, students });
  } catch (err) {
    next(err);
  }
};

// GET /api/students/:id
exports.getStudent = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student id" });
    }
    const student = await Student.findById(req.params.id)
      .populate("friends", "fname lname username bloodGroup")
      .populate("friendRequests", "fname lname username");
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    next(err);
  }
};

// PUT /api/students/:id  (only the owner may edit their own profile)
exports.updateStudent = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student id" });
    }
    if (req.params.id !== req.userId) {
      return res
        .status(403)
        .json({ message: "You can only edit your own profile" });
    }

    const updates = { ...req.body };
    PROTECTED_FIELDS.forEach((f) => delete updates[f]);

    const student = await Student.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    next(err);
  }
};

// DELETE /api/students/:id  (owner only)
exports.deleteStudent = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid student id" });
    }
    if (req.params.id !== req.userId) {
      return res
        .status(403)
        .json({ message: "You can only delete your own profile" });
    }

    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ message: "Student not found" });

    // Clean up references in other students' graphs
    await Student.updateMany(
      {},
      {
        $pull: {
          friends: student._id,
          friendRequests: student._id,
          sentRequests: student._id,
          pokes: { from: student._id },
        },
      }
    );

    res.json({ message: "Student deleted" });
  } catch (err) {
    next(err);
  }
};
