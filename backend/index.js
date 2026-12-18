import express from "express"
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();



const app = express();


app.use(express.json());



app.post("/signup",async (req , res) => {

    const { username , phoneno , password } = req.body;

    if( !username || !phoneno || !password ){
     return res.status(400).json({
        mesg : " something is wrong in there in the signup"
     })
    }

    const existingUser = await prisma.user.findFirst({
       where : { username:username }
    })

    if(!existingUser ){
        await prisma.user.create({
             data : {username,
            phoneno,password}
        })
    }

    if (existingUser) {
        return res.status(409).json({ msg: "User already exists" });
    }

    res.status(200).json({
        msg: "you have signed up"
    })


})


app.post("/signin" , async (req ,res ) => {
    const { username , password } = req.body;

    if( !username || !password){
        return res.status(400).json({
            msg: "something wrong in there in the signin"
        })
    }

    const user = await prisma.user.findFirst({
        where:{ username , password }
    })

    if(!user){
       return res.status(401).json({
            msg:" user not found "
        })
    }else{
        return res.status(200).json({
            msg : "you have signed in successfully"
        })
    }
})















app.listen(3000, ()=> {
    console.log("server has started on 3000");
})