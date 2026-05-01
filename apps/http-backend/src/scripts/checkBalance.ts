import { ethers } from "ethers";

const provider = new ethers.JsonRpcProvider("https://eth-sepolia.g.alchemy.com/v2/6xrhZjhBq0WDSiBf6FdlBLYRjTX5-y2p");
const wallet = new ethers.Wallet("0x4b759640ecb13583128b45bc9072da25ccee543f3ebbcc9702b5df5f3914bc0f", provider);

const erc20Abi = [
    "function balanceOf(address account) public view returns (uint256)",
    "function decimals() public view returns (uint8)",
    "function name() public view returns (string)",
    "function symbol() public view returns (string)",
    "function totalSupply() public view returns (uint256)",
    "function processedPayments(uint256 paymentId) public view returns (bool)"
];

const tokenAddress = "0xA40C7a91541b52F3f6111AFaE9769CBEFEce29A7";
const token = new ethers.Contract(tokenAddress, erc20Abi, provider);

async function checkBalance() {
    console.log("=== Token & Wallet Info ===");
    console.log("Token Address:", tokenAddress);
    console.log("Wallet Address:", wallet.address);
    
    try {
        const name = await token.name!();
        const symbol = await token.symbol!();
        const decimals = await token.decimals!();
        const totalSupply = await token.totalSupply!();
        
        console.log("\n=== Token Details ===");
        console.log("Name:", name);
        console.log("Symbol:", symbol);
        console.log("Decimals:", decimals);
        console.log("Total Supply:", ethers.formatUnits(totalSupply, decimals));
        
        const balance = await token.balanceOf!(wallet.address);
        console.log("\n=== Wallet Balance ===");
        console.log("Raw:", balance.toString());
        console.log("Formatted:", ethers.formatUnits(balance, decimals));
        
        // Check payment 14 status
        const payment14Processed = await token.processedPayments!(14);
        console.log("\n=== Payment 14 Status ===");
        console.log("Already processed:", payment14Processed);
        
    } catch (error) {
        console.error("Error:", error);
    }
}

checkBalance();