
// SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.13;
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";


contract MyToken is ERC20, Ownable {
    event PaymentProcessed(uint256 paymentId, address indexed from , address indexed to, uint256 amount);
    mapping(uint256 => bool) public processedPayments;


    constructor(uint256 _intialvalue) ERC20("Abhi", "Abhi") Ownable(msg.sender) {
       _mint(msg.sender, _intialvalue);
        
    }
    function mint(address to, uint256 amount) public onlyOwner{
            _mint(to, amount);
        }

        function pay (uint256  paymentId, address to, uint256 amount) public {
          require(to !=address(0), "Invalid address");
            require(amount > 0 , "Invalid ammount");
            require(!processedPayments[paymentId], "Already processed");

              processedPayments[paymentId] = true;

                _transfer(msg.sender, to, amount);

                 emit PaymentProcessed(paymentId, msg.sender, to, amount);

             

        }

}