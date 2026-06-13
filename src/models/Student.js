const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const studentSchema = new mongoose.Schema(
  {
    fname: { type: String, required: true, trim: true },
    lname: { type: String, required: true, trim: true },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    phone: { type: String, required: true, trim: true },
    password: { type: String, required: true, select: false },
    gender: { type: String, enum: ["male", "female", "other"], required: true },
    bloodGroup: { type: String, enum: BLOOD_GROUPS, required: true },

    district: { type: String, trim: true },
    upazila: { type: String, trim: true },
    presentAddress: { type: String, trim: true },
    permanentAddress: { type: String, trim: true },

    batches: {
      universityBatchNo: { type: String, trim: true },
      deptBatchNo: { type: String, trim: true },
    },

    roll: { type: String, trim: true },
    reg: { type: String, trim: true },
    session: { type: String, trim: true },

    // Social graph
    friends: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    // Incoming requests (people who want to be my friend)
    friendRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],
    // Outgoing requests (people I asked)
    sentRequests: [{ type: mongoose.Schema.Types.ObjectId, ref: "Student" }],

    pokes: [
      {
        from: { type: mongoose.Schema.Types.ObjectId, ref: "Student" },
        at: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Hash password before save when modified
studentSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

studentSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

studentSchema.statics.BLOOD_GROUPS = BLOOD_GROUPS;

module.exports = mongoose.model("Student", studentSchema);
