import { test } from "node:test";
import assert from "node:assert/strict";
import { ASIA, TRANSFER_TOPIC, toUnits, fromUnits, balanceOf, verifyPayment } from "../examples/asia.mjs";

const merchant = "0x1111111111111111111111111111111111111111";
const payer = "0x2222222222222222222222222222222222222222";
const topic = (a) => "0x" + a.slice(2).padStart(64, "0");
const hex = (n) => "0x" + n.toString(16);

function fakeChain({ receipt, head = 110n, balance = 0n }) {
  return async (method, params) => {
    if (method === "eth_getTransactionReceipt") return receipt;
    if (method === "eth_blockNumber") return hex(head);
    if (method === "eth_call") {
      assert.equal(params[0].to, ASIA);
      return hex(balance);
    }
    throw new Error(method);
  };
}

const transferLog = (to, amount, token = ASIA) => ({
  address: token,
  topics: [TRANSFER_TOPIC, topic(payer), topic(to)],
  data: hex(amount),
});

test("unit conversion", () => {
  assert.equal(toUnits("1.5"), 1500000000000000000n);
  assert.equal(fromUnits(toUnits("1000")), "1000");
  assert.equal(fromUnits(1n), "0.000000000000000001");
});

test("balanceOf", async () => {
  assert.equal(await balanceOf(fakeChain({ balance: toUnits("42") }), payer), toUnits("42"));
});

test("accepts a sufficient, confirmed payment", async () => {
  const receipt = { status: "0x1", blockNumber: hex(100n), logs: [transferLog(merchant, toUnits("1000"))] };
  const r = await verifyPayment(fakeChain({ receipt }), "0xabc", merchant, toUnits("1000"));
  assert.equal(r.paid, true);
  assert.equal(r.from, payer);
  assert.equal(r.confirmations, 11);
});

test("rejects underpayment, wrong token, wrong recipient and failed tx", async () => {
  const cases = [
    { status: "0x1", blockNumber: hex(100n), logs: [transferLog(merchant, toUnits("999"))] },
    { status: "0x1", blockNumber: hex(100n), logs: [transferLog(merchant, toUnits("1000"), "0x3333333333333333333333333333333333333333")] },
    { status: "0x1", blockNumber: hex(100n), logs: [transferLog(payer, toUnits("1000"))] },
    { status: "0x0", blockNumber: hex(100n), logs: [] },
  ];
  for (const receipt of cases) {
    const r = await verifyPayment(fakeChain({ receipt }), "0xabc", merchant, toUnits("1000"));
    assert.equal(r.paid, false);
  }
});

test("waits for confirmations", async () => {
  const receipt = { status: "0x1", blockNumber: hex(110n), logs: [transferLog(merchant, toUnits("5"))] };
  const r = await verifyPayment(fakeChain({ receipt, head: 110n }), "0xabc", merchant, toUnits("5"));
  assert.equal(r.paid, false);
  assert.equal(r.reason, "not enough confirmations");
});
