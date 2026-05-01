import { prismaClient } from "@repo/db/index";
import {xAck,xReadGroup}from "redisstream/client";
import { processPayment } from "../http-backend/src/services/processPayment";
const REGION_ID = process.env.REGION_ID!;
const WORKER_ID = process.env.WORKER_ID!;

async function main(){
     console.log(` Worker ${WORKER_ID} started`);

     //while(true){
        try{
          const res = await xReadGroup("REGION_ID", " WORKER_ID");

for (const stream of res) {
  for (const msg of stream.messages) {
    const { paymentId } = msg.message;

    await processPayment(Number(paymentId));

    await xAck("payment_group", msg.id);
  }
}
              // const promise="florr";
        }catch(e){
     
        }
      
     }

//}