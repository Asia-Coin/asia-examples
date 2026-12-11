// Usage: ETH_RPC_URL=https://... node examples/balance.mjs 0xYourAddress
import { rpc, balanceOf, fromUnits } from "./asia.mjs";

const [holder] = process.argv.slice(2);
if (!process.env.ETH_RPC_URL || !holder) {
  console.error("Usage: ETH_RPC_URL=<rpc> node examples/balance.mjs <address>");
  process.exit(1);
}
const raw = await balanceOf(rpc(process.env.ETH_RPC_URL), holder);
console.log(`${fromUnits(raw)} ASIA`);
