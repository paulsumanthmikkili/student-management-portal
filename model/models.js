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

const student_newRegisterData = mongoose.model("student_register", studentSchema);
const faculty_newRegisterData = mongoose.model("faculty_register", facultySchema);
const UploadProjects=mongoose.model("UploadProjects",Upload)
const UploadIntern=mongoose.model("UploadInterships",UploadInternships)
const Bonfide=mongoose.model("BonfideApply",BonfideApply);
const ApplicationNCCNss= mongoose.model("NCCNssApplication",NCCNSSApplication)
module.exports = { student_newRegisterData, faculty_newRegisterData,UploadProjects,UploadIntern,Bonfide,ApplicationNCCNss };
