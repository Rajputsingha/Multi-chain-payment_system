import express from "express";
import { ethers } from "ethers";
import dotenv from "dotenv";

import { authrouter } from "./routes/admin";
import { walletRouter } from "./routes/wallet";
import { paymentRouter } from "./routes/payement";
import { TransactionRouter } from "./routes/Transaction";

import { prismaClient } from "@repo/db/index";

dotenv.config();

const provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL);

const wallet = new ethers.Wallet(
  process.env.PRIVATE_KEY!,
  provider
);

const erc20Abi = [
  "event PaymentProcessed(uint256 paymentId, address indexed from, address indexed to, uint256 amount)"
];

const token = new ethers.Contract(
  process.env.ERC20_ADDRESS!,
  erc20Abi,
  wallet
);

console.log("ENV CONTRACT:", process.env.ERC20_ADDRESS);

token.on("PaymentProcessed", async (paymentId, from, to, amount) => {
  try {
    await prismaClient.payment.update({
      where: { id: Number(paymentId) },
      data: {
        status: "completed",
        confirmedAt: new Date(),
      },
    });

    await prismaClient.transaction.updateMany({
      where: { paymentId: Number(paymentId) },
      data: {
        status: "success",
        confirmedAt: new Date(),
      },
    });

    console.log("Event processed:", {
      paymentId: paymentId.toString(),
      from,
      to,
      amount: amount.toString(),
    });
  } catch (err) {
    console.error("DB update failed:", err);
  }
});

const app = express();
app.use(express.json());

app.use("/api", authrouter);
app.use("/api", walletRouter);
app.use("/api", paymentRouter);
app.use("/api", TransactionRouter);

app.listen(8080, () => {
  console.log("Server running on port 8080");
});
