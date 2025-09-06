import Razorpay from 'razorpay';

const razorpay = new Razorpay({
  key_id: "rzp_test_R6jOM1rcDuFKMo",
  key_secret: "4Ko8tyXeAEdCLvDCVZ7FW6YU"
});

async function testOrder() {
  try {
    const order = await razorpay.orders.create({
      amount: 1000,      // ₹10.00
      currency: "INR",
      receipt: "test_receipt_001",
    });
    console.log("Order created:", order);
  } catch (error) {
    console.error("Error creating order:", error);
  }
}

testOrder();
