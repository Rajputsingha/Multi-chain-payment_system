import { Router, Request } from "express";
export const paymentRouter:Router=Router();
import { middleware} from "./middleware";
import { prismaClient } from "@repo/db/index";
import { CreatePaymentSchema } from "@repo/validation/zod";
import { processPayment } from "../services/processPayment";
interface AuthenticatedRequest extends Request {
    userId?: number;
}

paymentRouter.use(middleware);

paymentRouter.post("/payment",async(req:AuthenticatedRequest,res)=>{
    const parseData=CreatePaymentSchema.safeParse(req.body);
    if(!parseData.success){
        res.json({
             message:"incorrect Inputs"
        })
        return;
    }
    const userId=req.userId;
    if(!userId){
        res.status(401).json({message:"Unauthorized"});
        return;
    
    }
    const {walletId,chain,amount,currency,toAddress}=parseData.data;

    try {
        const payment= await prismaClient.payment.create({
            data:{
               userId, walletId,chain,amount,currency,toAddress,
               status:"pending",

           externalId: `ext_${Date.now()}`, // for tracking (later you can link blockchain tx here)
            }
    
        });
   
        res.json({
            paymentId:(payment).id,
  status: "processing"
        })
    }catch(err){
        console.error("Error creating payment:", err);
        res.status(500).json({ message: "Failed to create payment" });
    

    }



})

paymentRouter.get("/payment",async(req:AuthenticatedRequest,res)=>{
    try{
        const userId=req.userId;
        if(!userId){
            res.status(401).json({message:"Unauthorized"});
            return;
    }

    const payement= await prismaClient.payment.findMany({
        where:{userId}

   
    })
    res.json(payement);
} catch(err){
    res.status(500).json({message:"Failed to fetch  payemnt"});

}
})
