import { Router } from "express";
import { CreateUserSchema,LoginSchema } from "@repo/validation/zod";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "./Secret";
import { prismaClient } from "@repo/db/index";
export const authrouter:Router=Router();


authrouter.post("/register",async(req,res)=>{
    const parseData=CreateUserSchema.safeParse(req.body);
 if(!parseData.success){
    console.log(parseData.error);
res.json({
    message:"Incorrect inputs"
})
return
}
try{
    const user=await prismaClient.user.create({
        data:{
        email:parseData.data.email,
        name:parseData.data.username,
        passwordHash:parseData.data.password,
        }
    })
    res.json({
 userId:user.id
    })
}
catch(e){

    res.status(411).json({
        message:"User already exists this username"
    })
}
        
})


 

authrouter.post("/login",async(req,res)=>{
    const parseData=LoginSchema.safeParse(req.body);
    if(!parseData.success){
        console.log(parseData.error);
        res.json({
            message:"Incorrect inputs"
        })
        return
    }
    
    try{
        const user=await prismaClient.user.findFirst({
            where:{
                email:parseData.data.email,
                passwordHash:parseData.data.password
            }
        })
        
        if(!user){
            res.status(401).json({
                message:"Invalid credentials"
            })
            return
        }
        
        const  token =jwt.sign({
            userId:user?.id
        },JWT_SECRET)
     res.json({ token });

    } catch(e){
        res.status(500).json({
            message:"Internal server error"
        })
    }
})