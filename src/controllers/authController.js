const jwt = require("jsonwebtoken");
const Student = require("../models/Student");

function signToken(id) {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const {
      fname,
      lname,
      username,
      email,
      phone,
      password,
      gender,
      bloodGroup,
      district,
      upazila,
      presentAddress,
      permanentAddress,
      batches,
      roll,
      reg,
      session,
    } = req.body;

    const exists = await Student.findOne({ $or: [{ email }, { username }] });
    if (exists) {
      return res
        .status(409)
        .json({ message: "Email or username already in use" });
    }

    const student = await Student.create({
      fname,
      lname,
      username,
      email,
      phone,
      password,
      gender,
      bloodGroup,
      district,
      upazila,
      presentAddress,
      permanentAddress,
      batches,
      roll,
      reg,
      session,
    });

    const token = signToken(student._id);
    const obj = student.toObject();
    delete obj.password;

    res.status(201).json({ token, student: obj });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login  (accepts email OR username)
exports.login = async (req, res, next) => {
  try {
    const { email, username, password } = req.body;
    if ((!email && !username) || !password) {
      return res
        .status(400)
        .json({ message: "Provide email/username and password" });
    }

    const query = email ? { email } : { username };
    const student = await Student.findOne(query).select("+password");
    if (!student || !(await student.comparePassword(password))) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const token = signToken(student._id);
    const obj = student.toObject();
    delete obj.password;

    res.json({ token, student: obj });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.me = async (req, res, next) => {
  try {
    const student = await Student.findById(req.userId);
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    next(err);
  }
};
