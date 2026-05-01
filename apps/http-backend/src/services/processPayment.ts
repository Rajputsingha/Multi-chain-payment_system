import { prismaClient } from "@repo/db/index";

import { token,provider,wallet } from "./blockchain";
import { ethers } from "ethers";

export const pay = async function (paymentId: number, toAddress: string, toamount: string | number) {
  try {
    const safeAddress = ethers.getAddress(toAddress);
    const decimals = await token.decimals?.();
    const amount = ethers.parseUnits(toamount.toString(), decimals);
    
    // Debug: Log all relevant info
    console.log("=== Payment Debug Info ===");
    console.log("Payment ID:", paymentId);
    console.log("To Address:", safeAddress);
    console.log("Amount (raw):", amount.toString());
    console.log("Amount (formatted):", toamount);
    console.log("Caller (wallet):", wallet.address);
    
    // Check if payment already processed
    try {
      const alreadyProcessed = await token.processedPayments?.(paymentId);
      console.log("Payment already processed:", alreadyProcessed);
      if (alreadyProcessed) {
        return {
          success: false,
          error: `Payment ${paymentId} has already been processed`,
        };
      }
    } catch (e) {
      console.log("Could not check processedPayments:", e);
    }
    
    // balance check 
    const fromBalance = await token.balanceOf?.(wallet.address);
    console.log("Caller balance (raw):", fromBalance?.toString());
    const formattedBalance = fromBalance ? ethers.formatUnits(fromBalance, decimals) : "0";
    console.log("Caller balance (formatted):", formattedBalance);
    
    if (fromBalance < amount) {
      return {
        success: false,
        error: `Insufficient funds. Have: ${formattedBalance}, Need: ${toamount}`,
      };
    }

    // gas estimate 
    const payFn = token.pay;
    if (!payFn) throw new Error("pay function not available");

    console.log("Estimating gas...");
    const gasEstimate = await payFn.estimateGas(
      paymentId,
      safeAddress,
      amount
    );
    console.log("Gas estimate:", gasEstimate.toString());
    
    const fee = await provider.getFeeData();
    console.log("Fee data:", fee);

    const tx = await payFn(paymentId, safeAddress, amount, {
      gasLimit: (gasEstimate * 120n) / 100n,
      gasPrice: fee.gasPrice,
    });
    console.log("Transaction sent:", tx.hash);
    

return {
  success: true,
  txHash: tx.hash
};
  } catch (error: any) {
    console.error("Payment error details:", error);
    return {
      success: false,
      error: error?.message || "Payment failed",
    };
  }
};
export async function  processPayment(payementId:number) {

    try {
        console.log("processing payemnt:",payementId);

        const payment=await prismaClient.payment.findUnique({
            where:{id:payementId}
                
            })
            if(!payment){
                console.log("payment not found");
                return;
            }
            // create the transaction 

            const tx=await prismaClient.transaction.create({
                data:{
                   paymentId: payment.id,
        chain: payment.chain,        
        amount: payment.amount.toNumber(),
        direction: "out",
        status: "processing",
        txHash: "pending_" + Date.now()
            
                }
            })
            console.log("Transaction created:", tx.id);
            // call blockchain
               const result = await pay(
      payment.id,
      payment.toAddress,
      payment.amount.toNumber()
    );
    console.log("Blockchain result:", result);
              // update  transaction 

              await prismaClient.transaction.update({
                where:{id:tx.id},
                data:{
                     status: result.success ? "completed" : "failed", 
        txHash: result.txHash || tx.txHash,
        confirmedAt: result.success ? new Date() : null
                }
              })
              // update payment 
              await prismaClient.payment.update({
                where:{id:payementId},
                data:{
                       status: result.success ? "completed" : "failed",
                    confirmedAt:result.success ? new Date() :null
                      

                }
            
              });
               console.log("Payment completed:", payment.id);

    } catch (err) {
    console.error("Payment processing failed:", err);
  } 
  
    

    
}
