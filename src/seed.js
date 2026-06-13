// Seed the database with sample students + a small social graph.
// Usage: npm run seed   (wipes the students collection first)
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Student = require("./models/Student");

const PASSWORD = "pass1234"; // every seeded student shares this for easy testing

const students = [
  {
    fname: "Alice", lname: "Rahman", username: "alice", email: "alice@bucse9.com",
    phone: "01700000001", gender: "female", bloodGroup: "A+",
    district: "Dhaka", upazila: "Savar", presentAddress: "Mirpur, Dhaka",
    permanentAddress: "Savar, Dhaka", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "101", reg: "2023101", session: "2022-2023",
  },
  {
    fname: "Bob", lname: "Khan", username: "bob", email: "bob@bucse9.com",
    phone: "01700000002", gender: "male", bloodGroup: "B+",
    district: "Chittagong", upazila: "Patiya", presentAddress: "Agrabad, Ctg",
    permanentAddress: "Patiya, Ctg", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "102", reg: "2023102", session: "2022-2023",
  },
  {
    fname: "Cara", lname: "Sen", username: "cara", email: "cara@bucse9.com",
    phone: "01700000003", gender: "female", bloodGroup: "O-",
    district: "Khulna", upazila: "Dumuria", presentAddress: "Sonadanga, Khulna",
    permanentAddress: "Dumuria, Khulna", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "103", reg: "2023103", session: "2022-2023",
  },
  {
    fname: "Dipto", lname: "Hasan", username: "dipto", email: "dipto@bucse9.com",
    phone: "01700000004", gender: "male", bloodGroup: "A+",
    district: "Rajshahi", upazila: "Paba", presentAddress: "Shaheb Bazar, Rajshahi",
    permanentAddress: "Paba, Rajshahi", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "104", reg: "2023104", session: "2022-2023",
  },
  {
    fname: "Esha", lname: "Akter", username: "esha", email: "esha@bucse9.com",
    phone: "01700000005", gender: "female", bloodGroup: "AB+",
    district: "Sylhet", upazila: "Beanibazar", presentAddress: "Zindabazar, Sylhet",
    permanentAddress: "Beanibazar, Sylhet", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "105", reg: "2023105", session: "2022-2023",
  },
  {
    fname: "Fahim", lname: "Chowdhury", username: "fahim", email: "fahim@bucse9.com",
    phone: "01700000006", gender: "male", bloodGroup: "O+",
    district: "Barisal", upazila: "Babuganj", presentAddress: "Sadar Road, Barisal",
    permanentAddress: "Babuganj, Barisal", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "106", reg: "2023106", session: "2022-2023",
  },
  {
    fname: "Gina", lname: "Islam", username: "gina", email: "gina@bucse9.com",
    phone: "01700000007", gender: "female", bloodGroup: "B-",
    district: "Rangpur", upazila: "Mithapukur", presentAddress: "Jahaj Company, Rangpur",
    permanentAddress: "Mithapukur, Rangpur", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "107", reg: "2023107", session: "2022-2023",
  },
  {
    fname: "Hasib", lname: "Mahmud", username: "hasib", email: "hasib@bucse9.com",
    phone: "01700000008", gender: "male", bloodGroup: "A-",
    district: "Mymensingh", upazila: "Trishal", presentAddress: "Charpara, Mymensingh",
    permanentAddress: "Trishal, Mymensingh", batches: { universityBatchNo: "59", deptBatchNo: "9" },
    roll: "108", reg: "2023108", session: "2022-2023",
  },
];

async function seed() {
  await connectDB();

  await Student.deleteMany({});
  console.log("Cleared existing students.");

  // create() runs the pre-save hook so passwords get hashed
  const created = [];
  for (const s of students) {
    created.push(await Student.create({ ...s, password: PASSWORD }));
  }
  console.log(`Inserted ${created.length} students.`);

  const [alice, bob, cara, dipto, esha, fahim, gina, hasib] = created;

  // Helper: make two students friends (bidirectional)
  const makeFriends = (x, y) => {
    if (!x.friends.some((f) => f.equals(y._id))) x.friends.push(y._id);
    if (!y.friends.some((f) => f.equals(x._id))) y.friends.push(x._id);
  };

  // Helper: x has a pending request out to y
  const makeRequest = (x, y) => {
    x.sentRequests.push(y._id);
    y.friendRequests.push(x._id);
  };

  // Friendships
  makeFriends(alice, bob);
  makeFriends(alice, cara);
  makeFriends(bob, dipto);
  makeFriends(esha, fahim);
  makeFriends(gina, hasib);

  // Pending requests
  makeRequest(dipto, alice); // dipto -> alice (waiting)
  makeRequest(esha, alice); // esha  -> alice (waiting)
  makeRequest(cara, bob); // cara  -> bob   (waiting)

  // Pokes (friends poking each other)
  bob.pokes.push({ from: alice._id, at: new Date() });
  cara.pokes.push({ from: alice._id, at: new Date() });
  dipto.pokes.push({ from: bob._id, at: new Date() });

  await Promise.all(created.map((s) => s.save()));
  console.log("Wired up friendships, pending requests, and pokes.");

  console.log("\nSeed complete. Every student's password is:", PASSWORD);
  console.log("Sample logins (username): alice, bob, cara, dipto, esha, fahim, gina, hasib");

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
