const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const {
  getStudents,
  getStudent,
  updateStudent,
  deleteStudent,
} = require("../controllers/studentController");

router.get("/", auth, getStudents); // also handles ?bloodGroup=A+
router.get("/:id", auth, getStudent);
router.put("/:id", auth, updateStudent);
router.delete("/:id", auth, deleteStudent);

module.exports = router;
