const { application } = require("express");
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
const Upload=new mongoose.Schema({
  projectTitle:{
    type:String,
    required:true,
  },
  projectId:{
    type:String,
    required:true,
  },
  guideDetails:{
    type:String,
    required:true,
  },
  teamMembers:{
     type:String,
    required:true,
  },
  domain:{
     type:String,
    required:true,
  },
  department:{
     type:String,
    required:true,
  },
  projectType:{
    type:String,
    required:true,
  },
  year:{
     type:String,
    required:true,
  },
  abstract:{
    type:String,
    required:true,
  },
  Status:{
     type:String,
      required:true,
  },
  SumbitDate:{
    type:Date,
    default:Date.now,
  },
  ApprovedDate:{
    type:String,
    required:true,
  },
  createdby:{
    type:String,
    required:true,
  },
  ApplicationType:{
    type:String,
    default:"Projects"
  },
  ApprovedBy:{
    type:String,
    required:true,
  }
})
let UploadInternships=new mongoose.Schema({
  studentName:{
    type:String,
    required:true,
  },
  institution:{
    type:String,
    required:true,
  },
  learned:{
    type:String,
    required:true,
  },
  duration:{
    type:String,
    required:true,
  },
  domain:{
    type:String,
    required:true,
  },
  department:{
    type:String,
    required:true,
  },
  internshipType:{
    type:String,
    required:true,
  },
  year:{
    type:String,
    require:true,
  },
   SumbitDate:{
    type:Date,
    default:Date.now,
  },
  ApprovedDate:{
    type:String,
   required:true,
  },
  Status:{
     type:String,
    required:true,
  },
   createdby:{
    type:String,
    required:true,
  },
    ApplicationType:{
    type:String,
    default:"Internship"
  },
    ApprovedBy:{
    type:String,
    required:true,
  }
})

let BonfideApply=new mongoose.Schema({
  studentName:{
    type:String,
    required:true,
  },
  rollno:{
    type:String,
    required:true,
  },
  department:{
    type:String,
    required:true,
  },
  year:{
    type:String,
    required:true,
  },
  purpose:{
    type:String,
    required:true,
  },
  fatherName:{
     type:String,
    required:true,
  },
   SumbitDate:{
    type:Date,
    default:Date.now,
  },
  ApprovedDate:{
    type:String,
    required:true,
  },
  Status:{
     type:String,
     required:true,
  },
   createdby:{
    type:String,
    required:true,
  },
    ApplicationType:{
    type:String,
    default:"Bonafide"
  },
    ApprovedBy:{
    type:String,
    required:true,
  }
})

let NCCNSSApplication=new mongoose.Schema({
    studentName:{
      type:String,
      required:true
    },
     rollno:{
      type:String,
      required:true
    },
     department:{
      type:String,
      required:true
    },
     program:{
      type:String,
      required:true
    },
     activity:{
      type:String,
      required:true
    },
     duration:{
      type:String,
      required:true
    },
     facultyName:{
      type:String,
      required:true
    },
     achievements:{
      type:String,
      required:true
    },
    contact:{
      type:String,
      required:true
    },
     SumbitDate:{
    type:Date,
    default:Date.now,
  },
    ApprovedDate:{
    type:String,
  required:true,
  },
     Status:{
     type:String,
     required:true,
  },
   createdby:{
    type:String,
    required:true,
  },
    ApplicationType:{
    type:String,
    default:"NccApplication"
  },
    ApprovedBy:{
    type:String,
    required:true,
  }

})

const marksSchema = new mongoose.Schema({
  rollno: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  branch: {
    type: String,
    required: true
  },
  year: {
    type: String,
    required: true
  },
  semester: {
    type: String,
    required: true,
    enum: ['1', '2', '3', '4', '5', '6', '7', '8']
  },
  subjects: [{
    subjectName: {
      type: String,
      required: true
    },
    subjectCode: {
      type: String,
      required: true
    },
    mid1Marks: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    mid2Marks: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    assignmentMarks: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    },
    finalMarks: {
      type: Number,
      min: 0,
      max: 100,
      default: null
    }
  }],
  overallMid1: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  overallMid2: {
    type: Number,
    min: 0,
    max: 100,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure unique rollno-semester combination
marksSchema.index({ rollno: 1, semester: 1 }, { unique: true });

// Attendance Schema
const attendanceSchema = new mongoose.Schema({
  rollno: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  branch: {
    type: String,
    required: true
  },
  year: {
    type: String,
    required: true
  },
  semester: {
    type: String,
    required: true,
    enum: ['1', '2', '3', '4', '5', '6', '7', '8']
  },
  subjectName: {
    type: String,
    required: true
  },
  subjectCode: {
    type: String,
    required: true
  },
  totalClasses: {
    type: Number,
    required: true,
    min: 0
  },
  attendedClasses: {
    type: Number,
    required: true,
    min: 0
  },
  attendancePercentage: {
    type: Number,
    min: 0,
    max: 100,
    default: function() {
      return this.totalClasses > 0 ? ((this.attendedClasses / this.totalClasses) * 100) : 0;
    }
  },
  month: {
    type: String,
    required: true
  },
  year: {
    type: String,
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for attendance
attendanceSchema.index({ rollno: 1, semester: 1, subjectCode: 1, month: 1, year: 1 }, { unique: true });

const student_newRegisterData = mongoose.model("student_register", studentSchema);
const faculty_newRegisterData = mongoose.model("faculty_register", facultySchema);
const UploadProjects=mongoose.model("UploadProjects",Upload)
const UploadIntern=mongoose.model("UploadInterships",UploadInternships)
const Bonfide=mongoose.model("BonfideApply",BonfideApply);
const ApplicationNCCNss= mongoose.model("NCCNssApplication",NCCNSSApplication)
const StudentMarks = mongoose.model("StudentMarks", marksSchema);
const StudentAttendance = mongoose.model("StudentAttendance", attendanceSchema);
module.exports = { student_newRegisterData, faculty_newRegisterData,UploadProjects,UploadIntern,Bonfide,ApplicationNCCNss, StudentMarks, StudentAttendance };
