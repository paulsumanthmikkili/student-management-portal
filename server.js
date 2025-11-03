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
store.on("error", (error) => console.log("Session Store Error:", error));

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
app.get("/facultyDashBoard",(req,res)=>{
    return res.status(200).render("faculty_dashboard")
})
app.get("/facultyStatus",(req,res)=>{
    return res.status(200).render("faculty_statusApplication")
})
app.get("/facultyBonfideApproval",(req,res)=>{
    return res.status(200).render("faculty_bonfideApproval")
})
app.get("/facultyReviewProjects",(req,res)=>{
    return res.status(200).render("faculty_reviewProject")
})
app.get("/facultyNccNssApplication",(req,res)=>{
    return res.status(200).render("faculty_ncc_nssApproval")
})


let SystemOtp=null;
app.post('/optgeneration',(req,res)=>{
    const {otpgeneration,mail} = req.body;
    SystemOtp=otpgeneration;
    if(!mail){
       return res.status(400).json({
            message:"Please enter your email first!",
        })
    }
    else{
let transpoter=nodemailer.createTransport({
    service:"gmail",
    auth:{
        user:"paulsumanthmikkili@gmail.com",
        pass:"dxhawkodkdauuzrz"
    }
})
let option={
    from:"paulsumanthmikkili@gmail.com",
    to:mail,
    subject:"kucet student management portal login",
    text:`your registering otp :${otpgeneration}`
}
transpoter.sendMail(option,(err,info)=>{
if(err){
    console.log("mail error")
    return res.status(400).json({
      message:  "fail to send otp",
    })
}
else{
    console.log("mail send sucessfully",info.response);
   return res.status(200).json({
        message:"OTP sent to your email!",
    })
}
})
    }
})

//student Register data to database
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

//studentLogin
app.post("/StudentLoginData",async(req,res)=>{
    const {rollno,password}=req.body;
    try{
        let exist = await student_newRegisterData.findOne({rollno:rollno});
        if(!exist){
           return res.status(401).json({
                message:"invalid rollno"
            })
        }
        let hash = await bcrypt.compare(password,exist.password);
      if(!hash){
       return res.status(401).json({
            message:"invalid password"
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

app.post('/logout',(req,res)=>{
    req.session.destroy((err)=>{
        if(err) throw err;
        else{
           res.redirect('/studentLogin')
        }
    })
})


app.listen(port,()=>{
    console.log(`server is running at http://localhost:${port}`);
})




