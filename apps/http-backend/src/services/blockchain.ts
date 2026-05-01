
import { ethers } from "ethers";
import dotenv from "dotenv";


dotenv.config();
console.log("ENV CONTRACT:", process.env.ERC20_ADDRESS);

// Initialize provider and wallet
export const provider = new ethers.JsonRpcProvider(process.env.ETH_RPC_URL);
export const wallet = new ethers.Wallet(process.env.PRIVATE_KEY!, provider);

// ERC20 ABI for minting functionality
export const erc20Abi = [
    "function transfer(address to, uint256 amount) public returns (bool)",
    "function balanceOf(address account) public view returns (uint256)",
    "function decimals() public view returns (uint8)",
    "function name() public view returns (string)",
    "function symbol() public view returns (string)",
    "function totalSupply() public view returns (uint256)",
    "event PaymentProcessed(uint256 paymentId, address indexed from, address indexed to, uint256 amount)",
    "function pay(uint256 paymentId, address to, uint256 amount)",
    "function processedPayments(uint256 paymentId) public view returns (bool)"
];



// Create contract instance with wallet for transactions
export const token = new ethers.Contract(process.env.ERC20_ADDRESS!, erc20Abi, wallet);

//mintion logic
// Mint function

export const getBalance = async () => {
  const balance = await token.balanceOf?. (wallet.address);
  console.log("Wallet:", wallet.address);
  console.log("Token Balance:", balance.toString());
  return balance;
};


 
