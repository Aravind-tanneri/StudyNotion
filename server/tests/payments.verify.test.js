const test = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");

process.env.RAZORPAY_KEY = process.env.RAZORPAY_KEY || "rzp_test_dummy";
process.env.RAZORPAY_SECRET = process.env.RAZORPAY_SECRET || "test_razorpay_secret";

const Course = require("../models/Course");
const User = require("../models/User");
const { verifySignature } = require("../controllers/Payments");

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("verifySignature returns 400 when payment details are incomplete", async () => {
  const req = { body: { razorpay_order_id: "order_1" }, user: { id: "user_1" } };
  const res = mockRes();

  await verifySignature(req, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test("verifySignature rejects invalid HMAC signature with 400", async () => {
  const req = {
    body: {
      razorpay_order_id: "order_123",
      razorpay_payment_id: "pay_456",
      razorpay_signature: "tampered_signature",
      courses: ["course_1"],
    },
    user: { id: "user_1" },
  };
  const res = mockRes();

  await verifySignature(req, res);

  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
  assert.match(res.body.message, /Invalid Signature/i);
});

test("verifySignature enrolls student and returns 200 for valid HMAC signature", async () => {
  const orderId = "order_valid_1";
  const paymentId = "pay_valid_1";
  const validSig = crypto
    .createHmac("sha256", process.env.RAZORPAY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const origCourseUpdate = Course.findOneAndUpdate;
  const origUserUpdate = User.findOneAndUpdate;

  Course.findOneAndUpdate = async () => ({ _id: "course_1", courseName: "MERN Bootcamp" });
  User.findOneAndUpdate = async () => ({ _id: "user_1", name: "Test Student", email: "student@example.com" });

  try {
    const req = {
      body: {
        razorpay_order_id: orderId,
        razorpay_payment_id: paymentId,
        razorpay_signature: validSig,
        courses: ["course_1"],
      },
      user: { id: "user_1" },
    };
    const res = mockRes();

    await verifySignature(req, res);

    assert.equal(res.statusCode, 200);
    assert.equal(res.body.success, true);
  } finally {
    Course.findOneAndUpdate = origCourseUpdate;
    User.findOneAndUpdate = origUserUpdate;
  }
});
