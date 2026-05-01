import { token,wallet,provider } from "./blockchain";
import { ethers } from "ethers";

export const transfer = async function (
  toAddress: string,
  toamount: string | number
) {
  try {
    // validate address
    const safeAddress = ethers.getAddress(toAddress);

    // decimals
    const decimals = await token.decimals?.();
    if (decimals === undefined) {
      throw new Error("decimals() not available");
    }

    const amount = ethers.parseUnits(
      toamount.toString(),
      decimals
    );

    // balance check
    const fromBalance = await token.balanceOf?.(wallet.address);
    if (fromBalance === undefined) {
      throw new Error("failed to get sender balance");
    }

    if (fromBalance < amount) {
      throw new Error("insufficient balance");
    }

    // gas estimate
    const gasEstimate = await token.transfer?.estimateGas(
  safeAddress,
  amount
);

if (!gasEstimate) {
  throw new Error("Gas estimation failed");
}

    const fee = await provider.getFeeData();

    // send tx (NO wait)
    const tx = await token.transfer?.(safeAddress, amount, {
     gasLimit: (gasEstimate * 120n) / 100n,
      gasPrice: fee.gasPrice
    });

    console.log("Transfer TX:", tx.hash);

    return {
      success: true,
      txHash: tx.hash
    };

  } catch (error: any) {
    return {
      success: false,
      error: error?.message || "Transfer failed"
    };
  }
};