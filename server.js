const express = require("express");
const app=express();
const port=5000;
const bodyParser=require("body-parser");
const cors=require("cors");
const bcrypt=require("bcrypt");
const session=require("express-session");
const mongodbstore=require("connect-mongodb-session")(session);
const mongoose=require("mongoose");
const dotenv=require("dotenv");
const {student_newRegisterData,faculty_newRegisterData,UploadProjects,UploadIntern,Bonfide,ApplicationNCCNss,StudentMarks}=require("./model/models");
const { message } = require("statuses");
const nodemailer=require("nodemailer");
const { name } = require("ejs");


dotenv.config();

//middle wares
app.use(express.json());
app.use(bodyParser.urlencoded({extended:true}));
//css 
app.use(express.static("public"));

//ejs
app.set("view engine","ejs");
app.set("views","./views");


let db=mongoose.connect(process.env.data).then((res)=>{
    console.log(`mongo db connected sucessfully`);
}).catch((err)=>{
    console.log(`mongodb fail to connect`)
})
//connecting session to db

const store=new mongodbstore({
    uri:process.env.data,
    collection:"kucet_session"
});

//creating session
app.use(session({
    secret:process.env.key,
    resave:false,
    saveUninitialized:false,
    store:store,
    cookie:{
        maxAge: 1 *60 * 60 * 1000 ,
    },
}));

let studentCheckAuth=(req,res,next)=>{
    if(req.session.isAuth){
        next();
    }
    else{
        res.redirect('/studentLogin')
    }
}

let facultyCheckAuth=(req,res,next)=>{
    if(req.session.isAuthFaculty){
        next();
    }
    else{
        res.redirect('/facultyLogin');
    }
}

//home page router
app.get("/",(req,res)=>{
    return res.status(200).render("index")
})
app.get("/studentLogin",(req,res)=>{
    return res.status(200).render("student_Login")
})
app.get("/studentRegistation",(req,res)=>{
    return res.status(200).render("student_Registaion")
})
app.get("/studentForgetPassword",(req,res)=>{
    return res.status(200).render("student_ForgetPassword")
})
app.get("/studentDashBoard",studentCheckAuth,(req,res)=>{
    return res.status(200).render("student_DashBoard")
})
app.get("/studentUploadProjects",studentCheckAuth,(req,res)=>{
    return res.status(200).render("upload_Project")
})
app.get("/studentAchievments",(req,res)=>{
    return res.status(200).render("student_Achievment")
})
app.get("/studentStatus",studentCheckAuth,(req,res)=>{
    return res.status(200).render("status")
})
app.get("/studentNccNssApplication",studentCheckAuth,(req,res)=>{
    return res.status(200).render("ncc_nss_application")
})
app.get("/studentInterships",studentCheckAuth,(req,res)=>{
    return res.status(200).render("intership")
})
app.get("/studentBonfideApplication",studentCheckAuth,(req,res)=>{
    return res.status(200).render("bonfide")
})
app.get('/studentOR',studentCheckAuth,(req,res)=>{
    return res.status(200).render('student_ORCode');
})
app.get('/studentMarks',studentCheckAuth,(req,res)=>{
    return res.status(200).render('student_marks');
})
app.get('/studentAttendance',studentCheckAuth,(req,res)=>{
    return res.status(200).render('student_attendance');
})
app.get("/miniProject",(req,res)=>{
    return res.status(200).render("mini_Project")
})

app.get("/majorProject",(req,res)=>{
    return res.status(200).render("major_Project")
})
app.get("/about",(req,res)=>{
    return res.status(200).render("about")
})
app.get("/facultyLogin",(req,res)=>{
    return res.status(200).render("faculty_login")
})
app.get("/facultyRegistation",(req,res)=>{
    return res.status(200).render("faculty_Registation")
})
app.get("/facultyForgetPassword",(req,res)=>{
    return res.status(200).render("faculty_forgetpassword")
})
app.get("/facultyDashBoard",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_dashboard")
})
app.get("/facultyStatus",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_statusApplication")
})
app.get("/facultyBonfideApproval",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_bonfideApproval")
})
app.get("/facultyReviewProjects",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_reviewProject")
})
app.get("/facultyInternshipApproval",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_internshipApproval")
})
app.get("/facultyNccNssApplication",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_ncc_nssApproval")
})
app.get("/facultyMarksManagement",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_marksManagement")
})


let SystemOtp=null;  //STUDENT REGISTER OTP
let SystemForgetOtp=null; //STUDENT FORGET PASSWORD OTP
let Facultyregister_Otp=null; //FACULTY REGISTER OTP
let FacultyForgetOtp=null; //FACULTY FORGET PASSWORD OTP

/// MAIL SENDING FUNCTION

let mailfun = async (otp, mail, res) => {
  let transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: "paulsumanthmikkili@gmail.com",
      pass: "dxhawkodkdauuzrz",
    },
  });

  let options = {
    from: "paulsumanthmikkili@gmail.com",
    to: mail,
    subject: "KU Student Management Portal ",
    text: `Your One Time Password(OTP) for Register : ${otp}`,
  };

  transporter.sendMail(options, (err, info) => {
    if (err) {
      return res.status(400).json({ message: "Failed to send OTP. Try again." });
    } else {
        console.log("opt send sucessfully",info.response);
      return res.status(200).json({ message: "OTP sent to your email!" });
    }
  });
};

//STUDENT REGISTER OTP API

app.post('/optgeneration',(req,res)=>{
    const {otpgeneration,mail} = req.body;
    SystemOtp=otpgeneration;
    if(!mail){
       return res.status(400).json({
            message:"Please enter your email first!",
        })
    }
    else{
        mailfun(otpgeneration,mail,res);
    }
})

//student Register data to database API
app.post('/StudentAddData',async(req,res)=>{
    const {name,rollno,email,otp,password,confirmPassword}=req.body;
    try{
        const exist=await student_newRegisterData.findOne({rollno:rollno});
        if(exist){
          return res.status(400).json({
                message:"user already registered"
            })
        }
        else if(parseInt(otp)!==parseInt(SystemOtp)){
          return res.status(400).json({
                message:"invalid otp"
            })
        }
        else if(password!=confirmPassword){
           return res.status(400).json({
                message:"password and conformpassword must same"
            })
        }
        else{
            let saltRounds=12;
            let hashPassword=await bcrypt.hash(password,saltRounds);
            const data=new student_newRegisterData({
                name:name,
                rollno:rollno,
                email:email,
                password:hashPassword
            });
             req.session.person={
                name,rollno,email
            }
            await data.save();
           return res.status(200).json({
                message:"user registerd sucessfully"
            })
        }
    }
    catch(err){
      return res.status(500).json({
            message:"server error"
        })
    }
})

//studentLogin API

app.post("/StudentLoginData",async(req,res)=>{
    const {rollno,password}=req.body;
    try{
        let exist = await student_newRegisterData.findOne({rollno:rollno});
        if(!exist){
           return res.status(401).json({
                message:"User not registered"
            })
        }
        let hash = await bcrypt.compare(password,exist.password);
      if(!hash){
       return res.status(401).json({
            message:"Invalid password"
        })
        }
        else{
            req.session.isAuth=true;
            req.session.person={
                name:exist.name,
                rollno:exist.rollno,
                email:exist.email
            }
          return res.status(200).json({
                message:"login"
            })
        }

    }catch(err){
      return res.status(500).json({
            message:"internal server error"
        })
    }
})


//student Logout

app.post('/logout',(req,res)=>{
    req.session.destroy((err)=>{
        if(err) throw err;
        else{
           res.redirect('/studentLogin')
        }
    })
})

//STUDENT FORGET PASSWORD OTP API

app.post('/forgetPasswordOtp',async(req,res)=>{
    const {rollno,otpgeneration} = req.body;
    SystemForgetOtp=otpgeneration;
    let data=await student_newRegisterData.findOne({rollno});
    let existingMail=data.email;
    if(!existingMail){
        return res.status(400).json({
            message:"no mail found"
        })
          }
          else {
     mailfun(SystemForgetOtp, existingMail, res);
}

    
})


//studentforget password API

app.put('/StudentForgetPassword',async(req,res)=>{
    const {rollno,otp,password} = req.body;
    try{
        let exist = await student_newRegisterData.findOne({rollno});
        if(!exist){
          return  res.status(400).json({
                message:"rollno no exixting"
            })
        }
        else if(parseInt(otp)!==parseInt(SystemForgetOtp)){
           return res.status(400).json({
                message:"otp invalid"
            })
        }
        else{
            let saltRounds=12;
            let hashPassword=await bcrypt.hash(password,saltRounds);
           exist.password = hashPassword;
           await exist.save();
           res.status(200).json({
            message:"password change successfully"
           })
        }

    }
    catch(err){
        res.status(500).json({
            message:"Server error"
        })
    }
})


//FACULTY REGISTER OTP
app.post('/FacultyRegisterOtp',(req,res)=>{
    const{otpgeneartion,email}=req.body;
    Facultyregister_Otp=otpgeneartion;
    mailfun(otpgeneartion,email,res);
})
//FACULTY REGISTER DATA TO DATABASE API

app.post('/FacultyAddData',async(req,res)=>{
    const {name,facultyId,email,otp,password,confirmPassword} = req.body;
    try{
    const exist=await faculty_newRegisterData.findOne({facultyId});
    if(exist){
     return res.status(400).json({
            message:"User already exist"
        })
    }
    else if(parseInt(otp)!==parseInt(Facultyregister_Otp)){
        return res.status(400).json({
            message:"Invalid otp"
        })
    }
    else if(password!==confirmPassword){
        return res.status(400).json({
            message:"password and confirm password must same"
        })
    }
    else{
        let saltRounds=12;
        let hashPassword=await bcrypt.hash(password,saltRounds);
        const data=new faculty_newRegisterData({name,facultyId,email,password:hashPassword});
        req.session.person={
            facultyId,name,email
        }
        await data.save();
        return res.status(200).json({
            message:"Register sucessfully"
        })

    }
    }
    catch(err){
        return res.status(500).json("internal server error");
    }
})

//FACULTY LOGIN API

app.post('/FacultyLoginData',async(req,res)=>{
    const {facultyId,password}=req.body;
    try{
    let userexist=await faculty_newRegisterData.findOne({facultyId});
    if(!userexist){
        return res.status(400).json({
            message:"User not Exist"
        })
    }
    else{
        let hashPassword=await bcrypt.compare(password,userexist.password);
        if(!hashPassword){
            return res.status(400).json({
                message:"Invalid password"
            })
        }
        else{
            req.session.isAuthFaculty=true;
            req.session.person={
                name:userexist.name,
                facultyId:userexist.facultyId,
                email:userexist.email
            }
            return res.status(200).json({
                message:"login"
            })
        }
    }
} catch(err){
    return res.status(500).json("internal server error");
}
})
app.post('/FacultyForgetPasswordOtp',async(req,res)=>{
    const {facultyId,otpgeneration} = req.body;
    FacultyForgetOtp=otpgeneration;;
    try{
        let exist=await faculty_newRegisterData.findOne({facultyId});
        if(!exist){
            return res.status(400).json({
                message:"User not exist",
            });
        }
        else{
            mailfun(otpgeneration,exist.email,res);
        }
    }
    catch(err){
        return res.status(500).json("Internal server error")
    }
})

app.put('/FacultyForgetPassword',async(req,res)=>{
    const {facultyId,otp,password} = req.body;
    try{
        let exist=await faculty_newRegisterData.findOne({facultyId});
        if(!exist){
            return res.status(400).json({
                message:"User not exist",
            })
        }
        else if(parseInt(otp)!==parseInt(FacultyForgetOtp)){
            return res.status(400).json({
                message:"Invalid otp"
            })
        }
        else{
            let saltRounds=12;
            let hashPassword=await bcrypt.hash(password,12);
            exist.password=hashPassword;
            await exist.save();
            return res.status(200).json({
                message:"Password changed Sucessfully",
            });
        }
    }
    catch(err){
        return res.status(500).json("internal server error")
    }
})

app.post('/FacultyLogout',(req,res)=>{
    req.session.destroy((err)=>{
        if(err) throw err;
        else{
            res.redirect('/facultyLogin')
        }
    })
})
app.get('/DashBoardName',(req,res)=>{
    return res.status(200).json(req.session.person);
})
app.post('/UploadProjects',async(req,res)=>{
    const {projectTitle,projectId,guideDetails,teamMembers,domain,department,projectType,year,abstract} =req.body;
    try{
        let data=new UploadProjects({
            projectTitle,
            projectId,
            guideDetails,
            teamMembers,
            domain,
            department,
            projectType,
            year,
            abstract,
            Status:"Pending",
            ApprovedDate:"Pending",
            createdby:req.session.person.rollno,
             ApprovedBy:"Pending",
        })
        await data.save();
        return res.status(200).json({
            message:"Project Submited Sucessfully"
        })

    }
    catch(err){
        return res.status(500).json("Internal server error")
    }
})

app.post('/UploadInternship',async(req,res)=>{
    const {studentName,institution,learned,duration,domain,department,internshipType,year} = req.body;
    try{
        let data=new UploadIntern({
            studentName,
            institution,
            learned,
            duration,
            domain,
            department,
            internshipType,
            year,
            createdby:req.session.person.rollno,
             Status:"Pending",
            ApprovedDate:"Pending",
             ApprovedBy:"Pending",
        })
        await data.save();
        return res.status(200).json({
            message:"Internship Upload Sucessfully"
        })

    }
    catch(err){
        return res.status(500).json("Internal server error")
    }
})

app.post('/BonfideApply',async(req,res)=>{
    const {studentName , rollno, department,year, purpose,fatherName} = req.body;
    try{
        let data=new Bonfide({
            studentName,
            rollno,
            department,
            year,
            purpose,
            fatherName,
            createdby:req.session.person.rollno,
             Status:"Pending",
            ApprovedDate:"Pending",
             ApprovedBy:"Pending",
        })
        await data.save();
        return res.status(200).json({
            message:"Bonfide Applied Sucessfully",
        })
    }
    catch(err){
        return res.status(500).json("Internal server error")
    }
})
app.post('/NCC_NSS_Application',async(req,res)=>{
    const{studentName,rollno,department,program,activity,duration,facultyName,achievements,contact} = req.body;
    
   try{
        let data=new ApplicationNCCNss({
            studentName,
            rollno,
            department,
            program,
            activity,
            duration,
            facultyName,
            achievements,
            contact,
             Status:"Pending",
            ApprovedDate:"Pending",
            createdby:req.session.person.rollno,
             ApprovedBy:"Pending",
        });
        await data.save();
        return res.status(200).json({
            message:"Application Submitted Sucessfully"
        })
  }
    catch(err){
        return res.status(500).json("Internal server error");
    }
})

app.get('/ApplicationStatus',async(req,res)=>{

    let project=await UploadProjects.find({createdby:req.session.person.rollno});
    let Internship=await UploadIntern.find({createdby:req.session.person.rollno});
    let bonfide=await Bonfide.find({createdby:req.session.person.rollno});
    let nccApplication=await ApplicationNCCNss.find({createdby:req.session.person.rollno});
    
   return res.status(200).json(
    {
        project,
        Internship,
        bonfide,
        nccApplication
});
})

app.get('/applicationCounts', async(req, res) => {
    try {
        const rollno = req.session.person.rollno;
        
        const projects = await UploadProjects.find({ createdby: rollno });
        const internships = await UploadIntern.find({ createdby: rollno });
        const bonafides = await Bonfide.find({ createdby: rollno });
        const nccApps = await ApplicationNCCNss.find({ createdby: rollno });
        
        const allApps = [...projects, ...internships, ...bonafides, ...nccApps];
        
        const counts = {
            pending: allApps.filter(app => app.Status === 'Pending').length,
            approved: allApps.filter(app => app.Status === 'Approved').length,
            rejected: allApps.filter(app => app.Status === 'Rejected').length,
            total: allApps.length
        };
        
        return res.status(200).json(counts);
    } catch (error) {
        console.error('Error fetching application counts:', error);
        return res.status(500).json({ error: 'Failed to fetch counts' });
    }
})

app.get('/facultyApplicationCounts', async(req, res) => {
    try {
        const projects = await UploadProjects.find({ Status: 'Pending' });
        const internships = await UploadIntern.find({ Status: 'Pending' });
        const bonafides = await Bonfide.find({ Status: 'Pending' });
        const nccApps = await ApplicationNCCNss.find({ Status: 'Pending' });
        
        const counts = {
            projects: projects.length,
            internships: internships.length,
            bonafides: bonafides.length,
            nccApps: nccApps.length,
            total: projects.length + internships.length + bonafides.length + nccApps.length
        };
        
        return res.status(200).json(counts);
    } catch (error) {
        console.error('Error fetching faculty application counts:', error);
        return res.status(500).json({ error: 'Failed to fetch counts' });
    }
})

app.get('/OrCode',(req,res)=>{
    let data=req.session.person;

    let orCodeInformation={
        name:data.name,
        email:data.email,
        rollno:data.rollno
    }
    return res.status(200).json(orCodeInformation);
})


app.get('/projectReview',async(req,res)=>{
    let project=await UploadProjects.find({Status:"Pending"});
    return res.status(200).json(project);
    console.log(project);
})

app.post('/updateProjectStatus', async(req,res)=>{
    try {
        const { rollNo, status, remarks } = req.body;
        
        console.log('Updating project status:', { rollNo, status, remarks });
        
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        if (!rollNo) {
            return res.status(400).json({
                success: false,
                message: 'Roll number is required'
            });
        }
        
        const updatedProject = await UploadProjects.updateOne(
            { createdby: rollNo, Status: 'Pending' }, // Only update if still pending
            { 
                Status: status,
                ApprovedDate: new Date(),
                ApprovedBy: req.session.facultyId || 'Faculty'
            }
        );
        
        console.log('Update result:', updatedProject);
        
        if (updatedProject.modifiedCount > 0) {
            console.log('Project status updated successfully for rollNo:', rollNo);
            return res.status(200).json({
                success: true,
                message: 'Project status updated successfully'
            });
        } else {
            console.log('No project found or already updated for rollNo:', rollNo);
            return res.status(404).json({
                success: false,
                message: 'Project not found or already processed'
            });
        }
    } catch (error) {
        console.error('Error updating project:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating project status'
        });
    }
})

app.get('/approvedProjects', async(req,res)=>{
    try {
        const projectType = req.query.type; // 'mini' or 'major'
        
        console.log('Fetching approved projects for type:', projectType);
        
        // Fetch approved projects based on type
        let projects;
        if (projectType === 'mini') {
            projects = await UploadProjects.find({ Status: 'Approved', projectType: 'Mini Project' });
        } else if (projectType === 'major') {
            projects = await UploadProjects.find({ Status: 'Approved', projectType: 'Major Project' });
        } else {
            projects = await UploadProjects.find({ Status: 'Approved' });
        }

        console.log('Returning projects:', projects.length);
        return res.status(200).json(projects);
    } catch (error) {
        console.error('Error fetching approved projects:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching projects'
        });
    }
})

// Internship approval endpoints
app.get('/internshipReview',async(req,res)=>{
    let internships = await UploadIntern.find({Status:"Pending"});
    return res.status(200).json(internships);
    console.log(internships);
})

app.post('/updateInternshipStatus', async(req,res)=>{
    try {
        const { rollNo, status, remarks } = req.body;
        
        console.log('Updating internship status:', { rollNo, status, remarks });
        
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        if (!rollNo) {
            return res.status(400).json({
                success: false,
                message: 'Roll number is required'
            });
        }
        
        const updatedInternship = await UploadIntern.updateOne(
            { createdby: rollNo, Status: 'Pending' }, // Only update if still pending
            { 
                Status: status,
                ApprovedDate: new Date(),
                ApprovedBy: req.session.facultyId || 'Faculty'
            }
        );
        
        console.log('Update result:', updatedInternship);
        
        if (updatedInternship.modifiedCount > 0) {
            console.log('Internship status updated successfully for rollNo:', rollNo);
            return res.status(200).json({
                success: true,
                message: 'Internship status updated successfully'
            });
        } else {
            console.log('No internship found or already updated for rollNo:', rollNo);
            return res.status(404).json({
                success: false,
                message: 'Internship not found or already processed'
            });
        }
    } catch (error) {
        console.error('Error updating internship:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating internship status'
        });
    }
})

// Bonafide approval endpoints
app.get('/bonafideReview',async(req,res)=>{
    let bonafides = await Bonfide.find({Status:"Pending"});
    return res.status(200).json(bonafides);
    console.log(bonafides);
})

app.post('/updateBonafideStatus', async(req,res)=>{
    try {
        const { rollNo, status, remarks } = req.body;
        
        console.log('Updating bonafide status:', { rollNo, status, remarks });
        
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        if (!rollNo) {
            return res.status(400).json({
                success: false,
                message: 'Roll number is required'
            });
        }
        
        const updatedBonafide = await Bonfide.updateOne(
            { createdby: rollNo, Status: 'Pending' }, // Only update if still pending
            { 
                Status: status,
                ApprovedDate: new Date(),
                ApprovedBy: req.session.facultyId || 'Faculty'
            }
        );
        
        console.log('Update result:', updatedBonafide);
        
        if (updatedBonafide.modifiedCount > 0) {
            console.log('Bonafide status updated successfully for rollNo:', rollNo);
            return res.status(200).json({
                success: true,
                message: 'Bonafide status updated successfully'
            });
        } else {
            console.log('No bonafide found or already updated for rollNo:', rollNo);
            return res.status(404).json({
                success: false,
                message: 'Bonafide not found or already processed'
            });
        }
    } catch (error) {
        console.error('Error updating bonafide:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating bonafide status'
        });
    }
})

// NCC/NSS approval endpoints
app.get('/nccNssReview',async(req,res)=>{
    let nccNssApps = await ApplicationNCCNss.find({Status:"Pending"});
    return res.status(200).json(nccNssApps);
    console.log(nccNssApps);
})

app.post('/updateNccNssStatus', async(req,res)=>{
    try {
        const { rollNo, status, remarks } = req.body;
        
        console.log('Updating NCC/NSS status:', { rollNo, status, remarks });
        
        if (!status) {
            return res.status(400).json({
                success: false,
                message: 'Status is required'
            });
        }
        
        if (!rollNo) {
            return res.status(400).json({
                success: false,
                message: 'Roll number is required'
            });
        }
        
        const updatedNccNss = await ApplicationNCCNss.updateOne(
            { createdby: rollNo, Status: 'Pending' }, // Only update if still pending
            { 
                Status: status,
                ApprovedDate: new Date(),
                ApprovedBy: req.session.facultyId || 'Faculty'
            }
        );
        
        console.log('Update result:', updatedNccNss);
        
        if (updatedNccNss.modifiedCount > 0) {
            console.log('NCC/NSS status updated successfully for rollNo:', rollNo);
            return res.status(200).json({
                success: true,
                message: 'NCC/NSS status updated successfully'
            });
        } else {
            console.log('No NCC/NSS application found or already updated for rollNo:', rollNo);
            return res.status(404).json({
                success: false,
                message: 'NCC/NSS application not found or already processed'
            });
        }
    } catch (error) {
        console.error('Error updating NCC/NSS:', error);
        return res.status(500).json({
            success: false,
            message: 'Error updating NCC/NSS status'
        });
    }
})

// Get all application statuses for faculty dashboard
app.get('/allApplicationStatus', async(req,res)=>{
    try {
        const projects = await UploadProjects.find({});
        const internships = await UploadIntern.find({});
        const bonafides = await Bonfide.find({});
        const nccNssApps = await ApplicationNCCNss.find({});
        
        // Combine all applications
        const allApplications = [
            ...projects.map(app => ({ ...app.toObject(), ApplicationType: 'Projects' })),
            ...internships.map(app => ({ ...app.toObject(), ApplicationType: 'Internship' })),
            ...bonafides.map(app => ({ ...app.toObject(), ApplicationType: 'Bonafide' })),
            ...nccNssApps.map(app => ({ ...app.toObject(), ApplicationType: 'NccApplication' }))
        ];
        
        // Sort by submission date (most recent first)
        allApplications.sort((a, b) => new Date(b.SumbitDate) - new Date(a.SumbitDate));
        
        return res.status(200).json(allApplications);
    } catch (error) {
        console.error('Error fetching all applications:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching applications'
        });
    }
})



// Marks Management Routes
app.get('/getAllStudents', async(req, res) => {
    try {
        const students = await student_newRegisterData.find({}, 'name rollno email');
        return res.status(200).json(students);
    } catch (error) {
        console.error('Error fetching students:', error);
        return res.status(500).json({ error: 'Failed to fetch students' });
    }
});

app.post('/addOrUpdateMarks', async(req, res) => {
    try {
        const { rollno, semester, subjects, overallMid1, overallMid2 } = req.body;
        
        if (!rollno || !semester) {
            return res.status(400).json({ success: false, message: 'Roll number and semester are required' });
        }

        // Get student details
        const student = await student_newRegisterData.findOne({ rollno });
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }

        // For demo purposes, let's assume branch and year are derived from rollno
        // In a real application, you'd have this data in the student record
        const branch = rollno.substring(2, 5).toUpperCase(); // Extract branch from rollno (e.g., BIO from 21BIO1001)
        const year = rollno.substring(0, 2); // Extract year from rollno (e.g., 21 from 21BIO1001)

        const marksData = {
            rollno,
            name: student.name,
            branch,
            year: `20${year}`,
            semester,
            subjects: subjects || [],
            overallMid1: overallMid1 ? parseFloat(overallMid1) : null,
            overallMid2: overallMid2 ? parseFloat(overallMid2) : null,
            updatedAt: new Date()
        };

        const existingMarks = await StudentMarks.findOne({ rollno, semester });
        
        if (existingMarks) {
            // Update existing record
            await StudentMarks.updateOne({ rollno, semester }, marksData);
            return res.status(200).json({ success: true, message: 'Marks updated successfully' });
        } else {
            // Create new record
            const newMarks = new StudentMarks(marksData);
            await newMarks.save();
            return res.status(201).json({ success: true, message: 'Marks added successfully' });
        }
    } catch (error) {
        console.error('Error saving marks:', error);
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: 'Marks for this roll number and semester already exist' });
        }
        return res.status(500).json({ success: false, message: 'Error saving marks' });
    }
});

app.post('/addSubjectMarks', async(req, res) => {
    try {
        const { rollno, semester, subjectName, subjectCode, mid1Marks, mid2Marks, assignmentMarks, finalMarks } = req.body;
        
        if (!rollno || !semester || !subjectName || !subjectCode) {
            return res.status(400).json({ success: false, message: 'Roll number, semester, subject name, and subject code are required' });
        }

        const subjectData = {
            subjectName,
            subjectCode,
            mid1Marks: mid1Marks ? parseFloat(mid1Marks) : null,
            mid2Marks: mid2Marks ? parseFloat(mid2Marks) : null,
            assignmentMarks: assignmentMarks ? parseFloat(assignmentMarks) : null,
            finalMarks: finalMarks ? parseFloat(finalMarks) : null
        };

        const result = await StudentMarks.updateOne(
            { rollno, semester },
            {
                $push: { subjects: subjectData },
                $set: { updatedAt: new Date() }
            },
            { upsert: true }
        );

        return res.status(200).json({ success: true, message: 'Subject marks added successfully' });
    } catch (error) {
        console.error('Error adding subject marks:', error);
        return res.status(500).json({ success: false, message: 'Error adding subject marks' });
    }
});

app.get('/getStudentMarks', async(req, res) => {
    try {
        const { branch, year, semester } = req.query;
        let filter = {};

        if (branch && branch !== 'all') {
            filter.branch = branch;
        }
        if (year && year !== 'all') {
            filter.year = year;
        }
        if (semester && semester !== 'all') {
            filter.semester = semester;
        }

        const marks = await StudentMarks.find(filter).sort({ rollno: 1, semester: 1 });
        return res.status(200).json(marks);
    } catch (error) {
        console.error('Error fetching marks:', error);
        return res.status(500).json({ error: 'Failed to fetch marks' });
    }
});

app.get('/getBranchesAndYears', async(req, res) => {
    try {
        const branches = await StudentMarks.distinct('branch');
        const years = await StudentMarks.distinct('year');
        const semesters = ['1', '2', '3', '4', '5', '6', '7', '8'];
        return res.status(200).json({ branches, years, semesters });
    } catch (error) {
        console.error('Error fetching branches and years:', error);
        return res.status(500).json({ error: 'Failed to fetch filter data' });
    }
});

app.delete('/deleteStudentMarks/:rollno/:semester', async(req, res) => {
    try {
        const { rollno, semester } = req.params;
        
        const result = await StudentMarks.deleteOne({ rollno, semester });
        
        if (result.deletedCount === 0) {
            return res.status(404).json({ success: false, message: 'Marks record not found' });
        }
        
        return res.status(200).json({ success: true, message: 'Marks record deleted successfully' });
    } catch (error) {
        console.error('Error deleting marks:', error);
        return res.status(500).json({ success: false, message: 'Error deleting marks' });
    }
});

// Student-specific routes
app.get('/getMyMarks', async(req, res) => {
    try {
        const rollno = req.session.person.rollno;
        const marks = await StudentMarks.find({ rollno }).sort({ semester: 1 });
        return res.status(200).json(marks);
    } catch (error) {
        console.error('Error fetching student marks:', error);
        return res.status(500).json({ error: 'Failed to fetch marks' });
    }
});

app.get('/getMyAttendance', async(req, res) => {
    try {
        const rollno = req.session.person.rollno;
        const attendance = await StudentAttendance.find({ rollno }).sort({ semester: 1, subjectName: 1 });
        return res.status(200).json(attendance);
    } catch (error) {
        console.error('Error fetching student attendance:', error);
        return res.status(500).json({ error: 'Failed to fetch attendance' });
    }
});

app.listen(port,()=>{
    console.log(`server is running at http://localhost:${port}`);
})




