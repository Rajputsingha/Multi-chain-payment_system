// SPDX-License-Identifier: Unlicense
pragma solidity ^0.8.13;

import "../lib/forge-std/src/Test.sol";

import "../src/MyToken.sol";

contract TestMyToken is Test {
   MyToken  token;
      address recipient = address(0x1);


    function setUp() public {
        token = new MyToken(1000 ether);
    }
function testSimple() public {
       token.mint(address(this),100 ether);
   assertEq(token.balanceOf(address(this)), 1100 ether);

}

   function testTransfer() public {
     token.transfer(recipient, 50 ether);
     assertEq(token.balanceOf(address(this)), 950 ether );
     assertEq(token.balanceOf(recipient), 50 ether);
   }

function testPaySuccess() public {
    token.mint(address(this), 100 ether );
    token.pay(1, recipient, 20 ether);
assertEq(token.balanceOf(address(this)), 1080 ether); 
    assertEq(token.balanceOf(recipient),20 ether);

    
   }
   // duplictate payment
  function testDuplicatePaymentFails() public {
    token.mint(address(this),100 ether);

    token.pay(1, recipient, 20 ether);

     vm.expectRevert("Already processed");
        token.pay(1, recipient, 20 ether);
  }
   function testInvalidAddressFails() public {
        token.mint(address(this), 100 ether);

        vm.expectRevert("Invalid address");
        token.pay(1, address(0), 10 ether);
    }
        function testPayEmitsEvent() public {
        token.mint(address(this), 100 ether);

        vm.expectEmit(true, true, false, true);

        emit MyToken.PaymentProcessed(
            1,
            address(this),
            recipient,
            10 ether
        );

        token.pay(1, recipient, 10 ether);
    }
}

