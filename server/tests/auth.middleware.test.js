const test = require("node:test");
const assert = require("node:assert/strict");
const jwt = require("jsonwebtoken");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test-jwt-secret";

const {
  auth,
  isStudent,
  isInstructor,
  isAdmin,
  isInstructorOrAdmin,
} = require("../middlewares/auth");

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

test("auth rejects missing token with 401", async () => {
  const req = { cookies: {}, body: {}, header: () => undefined };
  const res = mockRes();
  let nextCalled = false;

  await auth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test("auth rejects invalid token with 401", async () => {
  const req = {
    cookies: {},
    body: {},
    header: (name) => (name === "Authorization" ? "Bearer invalid.jwt.token" : undefined),
  };
  const res = mockRes();
  let nextCalled = false;

  await auth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
  assert.equal(res.body.success, false);
});

test("auth attaches decoded user and calls next on valid JWT", async () => {
  const token = jwt.sign({ id: "u123", accountType: "Student" }, process.env.JWT_SECRET);
  const req = {
    cookies: {},
    body: {},
    header: (name) => (name === "Authorization" ? `Bearer ${token}` : undefined),
  };
  const res = mockRes();
  let nextCalled = false;

  await auth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, "u123");
  assert.equal(req.user.accountType, "Student");
});

test("role guards enforce Student, Instructor, Admin, and InstructorOrAdmin", async () => {
  const guards = [
    { fn: isStudent, allowed: ["Student"], denied: ["Instructor", "Admin"] },
    { fn: isInstructor, allowed: ["Instructor"], denied: ["Student", "Admin"] },
    { fn: isAdmin, allowed: ["Admin"], denied: ["Student", "Instructor"] },
    { fn: isInstructorOrAdmin, allowed: ["Instructor", "Admin"], denied: ["Student"] },
  ];

  for (const { fn, allowed, denied } of guards) {
    for (const role of allowed) {
      const res = mockRes();
      let nextCalled = false;
      await fn({ user: { accountType: role } }, res, () => {
        nextCalled = true;
      });
      assert.equal(nextCalled, true, `Expected ${role} to pass`);
    }

    for (const role of denied) {
      const res = mockRes();
      let nextCalled = false;
      await fn({ user: { accountType: role } }, res, () => {
        nextCalled = true;
      });
      assert.equal(nextCalled, false, `Expected ${role} to be rejected`);
      assert.equal(res.statusCode, 401);
      assert.equal(res.body.success, false);
    }
  }
});
