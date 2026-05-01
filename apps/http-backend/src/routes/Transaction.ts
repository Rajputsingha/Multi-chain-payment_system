import { Router,Request,Response } from "express";
import { TransactionSchema} from "@repo/validation/zod";
import { prismaClient } from "@repo/db/index";
import { middleware } from "./middleware";
import { error } from "console";
export const TransactionRouter:Router=Router();

interface AuthenticatedRequest extends Request{
    userId?: number
}
TransactionRouter.use(middleware);

TransactionRouter.post("/transaction",async(req:AuthenticatedRequest,res:Response)=>{
    const parseData=TransactionSchema.safeParse(req.body);
    if(!parseData.success){
        res.json({
     message:"incorrect inputs"
        })
        return
    }


    const userId=req.userId;
    if(userId === undefined || userId === null){
        res.status(401).json({messgae:'unotharized'})
        return
    }
    const userIdNumber = Number(userId);
    if (Number.isNaN(userIdNumber)) {
        res.status(400).json({ message: 'Invalid user id' });
        return;
    }
   
    const {paymentId,txHash,chain,direction,amount}=parseData.data;
    try{
        const transaction=await prismaClient.transaction.create({
            data:{
                paymentId,
                txHash,
                chain,
                direction,
                amount,
             }

        }) 
        res.json({transaction})
    }catch(err){
        res.status(500).json({ message: "Failed to create transaction", error: err });
    }

})

TransactionRouter.get("/transaction",async(req:AuthenticatedRequest,res:Response)=>{
    const userId=req.userId;

    if(userId === undefined || userId === null){
        res.status(401).json({message:"user not authorize"})
        return;
    }
    const userIdNumber = Number(userId);
    if (Number.isNaN(userIdNumber)) {
        res.status(400).json({ message: 'Invalid user id' });
        return;
    }
try{
    const transaction=await prismaClient.transaction.findMany({
        where:{
            payment: { 
                is: {userId: userIdNumber }
        },
    }
    })
    res.json({ transaction })
}catch(err){
    res.status(500).json({message:"Faield to fetch transaction ",error:err})
}
})

