import type { promises } from "node:dns";
import { createClient } from "redis";

const client=await createClient()
.on("error",(err)=> console.log("Redis client err",err))
.connect();

type PaymentEvent = {
  paymentId: string;
  userId: string;
};

 const STREAM_NAME = "payments_stream";
 async function xadd({paymentId, userId}:PaymentEvent) {
 await client.xAdd(
   
STREAM_NAME, '*', {
    paymentId,
    userId
}

 );
}
export  async function xAddBulk(payments:PaymentEvent[]){
    for (const p of payments){
        if(p. paymentId && p.userId)
        await xadd({
       paymentId:p.paymentId,
       userId:p.userId
    })        
    }

}

export async function xReadGroup(consumerGroup:string, workerId:string):Promise<any>{
    const res=await client.xReadGroup(
         consumerGroup,workerId, {
     key:STREAM_NAME,
     id:">",
         },{
           'COUNT':5
         }
    )
    return res;

}

export async function xAck( consumerGroup:string,   messageId: string){
        await client.xAck(STREAM_NAME,consumerGroup ,messageId); 


}