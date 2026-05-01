
import { Router, Request } from "express";
export const walletRouter:Router=Router();
import { middleware } from "./middleware";
import { prismaClient } from "@repo/db/index";
import { CreateWalletSchema } from "@repo/validation/zod";

interface AuthenticatedRequest extends Request {
    userId?: number;
}

walletRouter.use(middleware) //"Run this JWT check for every route in this router before doing anything else."

walletRouter.post("/wallet",async(req: AuthenticatedRequest, res)=>{
    const parseData=CreateWalletSchema.safeParse(req.body);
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
    
    const {chain,address}=req.body;
    try{
        const wallet= await prismaClient.wallet.create({
            data:{
                userId,chain,address
            }
        })
        res.json({walletId: wallet.id});
    } catch(e){
        res.status(500).json({message:"Failed to create wallet"});
    }
})

// GET /wallets
//Get all wallets for the logged-in user


walletRouter.get("/wallet",async(req: AuthenticatedRequest, res)=>{
try{
    const userId = req.userId;
    if(!userId){
        res.status(401).json({message:"Unauthorized"});
        return;
    }
    
    const wallets = await prismaClient.wallet.findMany({
        where:{userId}
    })
    res.json({wallets});
} catch(e){
    res.status(500).json({message:"Failed to fetch wallets"});
}
})