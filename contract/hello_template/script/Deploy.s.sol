// SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.13;

import "forge-std/Script.sol"; 
import "../src/MyToken.sol";
contract DeployScript is Script {
    function setUp() public {}

    function run() public {
        // Use the CLI-provided signer (e.g. `--private-key ...`)
        vm.startBroadcast();

        // Deploy MyToken with initial value of 1000
        MyToken token = new MyToken(1000 ether); 
        
        console.log("MyToken deployed at:", address(token));
        console.log("Token name: Abhi");
        console.log("Token symbol: Abhi");

        vm.stopBroadcast();
    }
}