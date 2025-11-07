const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollno: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
});

const facultySchema = new mongoose.Schema({
  name: { type: String, required: true },
  facultyId: { type: String, required: true },
  email: { type: String, required: true },
  password: { type: String, required: true },
});

const student_newRegisterData = mongoose.model("student_register", studentSchema);
const faculty_newRegisterData = mongoose.model("faculty_register", facultySchema);

module.exports = { student_newRegisterData, faculty_newRegisterData };
