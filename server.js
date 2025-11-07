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
const {student_newRegisterData,faculty_newRegisterData}=require("./model/models");
const { message } = require("statuses");
const nodemailer=require("nodemailer");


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
app.get("/facultyNccNssApplication",facultyCheckAuth,(req,res)=>{
    return res.status(200).render("faculty_ncc_nssApproval")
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
    subject: "KU Student Management Portal OTP",
    text: `Your OTP is: ${otp}`,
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
    console.log(req.body);
    try{
    let userexist=await faculty_newRegisterData.findOne({facultyId});
    console.log(userexist);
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

app.listen(port,()=>{
    console.log(`server is running at http://localhost:${port}`);
})




