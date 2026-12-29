import express from "express"
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs"
const JWT_SECRET = process.env.JWT_SECRET;
import { authMiddleware } from "./middleware/auth.js";
import cors from "cors";
const prisma = new PrismaClient();



const app = express();

app.use(cors());
app.use(express.json());



app.post("/signup",async (req , res) => {

    const { username , phoneno , password } = req.body;

    if( !username || !phoneno || !password ){
     return res.status(400).json({
        msg : " something is wrong in there in the signup"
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
                    msg: "invalid password"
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
    try {
        const { name , phone } = req.body;

        if( !name ){
            return res.status(400).json({
                msg: "invalid name"
            })
        }

        const newCustomer = await prisma.customer.create(
            {data : { name, phone }}
        )

        return res.status(201).json({
            msg : " customer add in database",
            newCustomer
        })
    } catch (err) {
        if (err.code === "P2002") {
            return res.status(409).json({ msg: "Customer with this phone already exists" });
        }
        return res.status(500).json({ msg: "Failed to create customer" });
    }
})


app.get("/customers" , authMiddleware , async ( req , res )=> {

    const customers = await prisma.customer.findMany();

    return res.json({
        customers
    })
})

app.post("/transactions" , authMiddleware , async (req , res ) => {
    try {
        const { customerId , type , amount , note } = req.body ;

        if( !customerId || (type !== "DIYE" && type !== "LIYE") || !amount || amount <= 0 ){
            return res.status(400).json({
                msg:"invalid transaction"
            })
        }

        const result = await prisma.$transaction(async (tx) => {
             const transaction = await tx.transaction.create({ //$transaction is function not a prisma table
                data:{
                    customerId,userId : req.user.id , type, amount, note
                }
            })

               const updatedCustomer = await tx.customer.update({
                where:{ id : customerId  },
                data : {
                    balance : type === "DIYE" ? { increment : amount} : { decrement : amount}
                }
            })

             return { transaction , updatedCustomer };   
        })

        return res.status(201).json({
                msg : "created transaction and updated the customer successfully",
                result
        })
    } catch (err) {
        return res.status(500).json({ msg: "Failed to record transaction" });
    }
})

app.get("/customers/:id/transactions", authMiddleware, async (req, res) => {
    try {
        const customerId = Number(req.params.id);

        if (isNaN(customerId)) {
            return res.status(400).json({ msg: "Invalid customer ID" });
        }

        const transactions = await prisma.transaction.findMany({
            where: { customerId },
            orderBy: { createdAt: "desc" },
            include: {
                user: { select: { id: true, username: true } }
            }
        });

        return res.status(200).json({ transactions });
    } catch (err) {
        return res.status(500).json({ msg: "Failed to fetch transactions" });
    }
})




app.listen(3000, ()=> {
    console.log("server has started on 3000");
})