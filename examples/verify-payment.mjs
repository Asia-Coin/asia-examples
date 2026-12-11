// Usage: ETH_RPC_URL=https://... node examples/verify-payment.mjs <txHash> <merchantAddress> <minAmountASIA>
import { rpc, verifyPayment, toUnits, fromUnits } from "./asia.mjs";

const [tx, merchant, min] = process.argv.slice(2);
if (!process.env.ETH_RPC_URL || !tx || !merchant || !min) {
  console.error("Usage: ETH_RPC_URL=<rpc> node examples/verify-payment.mjs <txHash> <merchant> <minAmount>");
  process.exit(1);
}
const r = await verifyPayment(rpc(process.env.ETH_RPC_URL), tx, merchant, toUnits(min));
console.log(r.paid ? `Paid: ${fromUnits(r.amount)} ASIA from ${r.from}` : `Not accepted: ${r.reason}`);
process.exit(r.paid ? 0 : 2);
