// //$env:DATABASE_URL="postgresql://postgres:mysecretpassword@localhost:5432/postgres"   
import { prismaClient } from "@repo/db/index";
import { xAddBulk } from "redisstream/client";
 async function main(){
const payment=await prismaClient.payment.findMany({
    where:{
   status: "completed", 
   queuedAt:null
    },
    select:{
        id:true,
        userId:true

    },
       take: 50,

})
 if (payment.length === 0) {
    console.log("No payments");
    return;
  }

const filterde=[];
for (const w of payment) {
if(w.userId && w.id){
    filterde.push({
        paymentId:w.id.toString(),
        userId:w.userId.toString()
    })
}


}
await xAddBulk(filterde);
// marked ass queuedAT
  await prismaClient.payment.updateMany({
    where: {
      id: { in: payment.map((p) => p.id) },
    },
    data: {
      queuedAt: new Date(),
    },
  });

  console.log(`Queued ${filterde.length} payments`);
}


// run every 5 sec
setInterval(main, 5000);

// run immediately
main();
    
;

