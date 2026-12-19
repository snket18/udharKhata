import express from "express"
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"
const JWT_SECRET = process.env.JWT_SECRET;
import { authMiddleware } from "./middleware/auth.js";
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

     if (existingUser) {
        return res.status(409).json({ msg: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password,10);

      if(!existingUser ){
         const newUser = await prisma.user.create({
             data : {
                username,
                phoneno,
                password:hashedPassword}
    })

    const token = jwt.sign(
            {
                id : newUser.id ,
                username : newUser.username
            }
            , JWT_SECRET
    );
  
    res.status(200).json({
        msg: "you have signed up",
        token
    })


    }

})


app.post("/signin" , async (req ,res ) => {
    const { username , password } = req.body;

    if( !username || !password){
        return res.status(400).json({
            msg: "something wrong in there in the signin"
        })
    }

    const user = await prisma.user.findFirst({
        where:{ username }
    })

    if(!user){
       return res.status(401).json({
            msg:" user not found "
        })
    }else{
        const isMatch = await bcrypt.compare(password , user.password);

        if(!isMatch){
            return res.status(401).json(
                {
                    mesg: "invalid password"
                }
            )
        }else{

            const token = jwt.sign({
                    id:user.id ,
                    username : user.username,
                }, JWT_SECRET
            )
         
            
            return res.status(200).json({
                msg : "you have signed in successfully",
                token 
            })
        }

        
    }
})



app.post("/customers" ,authMiddleware, async ( req , res ) => {
    // name and phoneno from customer

    const { name , phone } = req.body;

    if( !name ){
        return res.status(403).json({
            msg: "invalid name"
        })
    }else {

        const newCustomer = await prisma.customer.create(
            {data : { name, phone }}
        )

        res.json({
            msg : " customer add in database",
            newCustomer
        })
    }
})


app.get("/customers" , authMiddleware , async ( req , res )=> {

    const customers = await prisma.customer.findMany();

    return res.json({
        customers
    })
})


app.listen(3000, ()=> {
    console.log("server has started on 3000");
})