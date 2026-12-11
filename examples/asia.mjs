// Minimal helpers for working with ASIA over plain Ethereum JSON-RPC. No dependencies.

export const ASIA = "0xf519381791c03dd7666c142d4e49fd94d3536011";
export const DECIMALS = 18;
// keccak256("Transfer(address,address,uint256)")
export const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";

export function rpc(url, fetchImpl = fetch) {
  let id = 0;
  return async (method, params) => {
    const res = await fetchImpl(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
    });
    const json = await res.json();
    if (json.error) throw new Error(json.error.message);
    return json.result;
  };
}

const pad = (addr) => addr.toLowerCase().replace(/^0x/, "").padStart(64, "0");
const topicToAddress = (t) => "0x" + t.slice(-40);

export function toUnits(amount) {
  const [whole, frac = ""] = String(amount).split(".");
  return BigInt(whole) * 10n ** 18n + BigInt((frac + "0".repeat(18)).slice(0, 18) || "0");
}

export function fromUnits(raw) {
  const s = raw.toString().padStart(19, "0");
  const whole = s.slice(0, -18);
  const frac = s.slice(-18).replace(/0+$/, "");
  return frac ? `${whole}.${frac}` : whole;
}

/** ASIA balance of an address, as a raw bigint (18 decimals). */
export async function balanceOf(call, holder) {
  const data = "0x70a08231" + pad(holder);
  return BigInt(await call("eth_call", [{ to: ASIA, data }, "latest"]));
}

/**
 * Checks that a transaction paid at least `minAmount` ASIA to `merchant`.
 * This is the check a shop or platform runs before accepting an ASIA payment.
 * Returns { paid, amount, from, confirmations }.
 */
export async function verifyPayment(call, txHash, merchant, minAmount, minConfirmations = 3) {
  const receipt = await call("eth_getTransactionReceipt", [txHash]);
  if (!receipt) return { paid: false, reason: "transaction not found or still pending" };
  if (receipt.status !== "0x1") return { paid: false, reason: "transaction failed" };

  let amount = 0n;
  let from = null;
  for (const log of receipt.logs) {
    if (log.address.toLowerCase() !== ASIA) continue;
    if (log.topics[0] !== TRANSFER_TOPIC) continue;
    if (topicToAddress(log.topics[2]) !== merchant.toLowerCase()) continue;
    amount += BigInt(log.data);
    from = topicToAddress(log.topics[1]);
  }

  const head = BigInt(await call("eth_blockNumber", []));
  const confirmations = Number(head - BigInt(receipt.blockNumber) + 1n);
  if (amount < minAmount) return { paid: false, reason: "amount too low", amount, from, confirmations };
  if (confirmations < minConfirmations) return { paid: false, reason: "not enough confirmations", amount, from, confirmations };
  return { paid: true, amount, from, confirmations };
}
