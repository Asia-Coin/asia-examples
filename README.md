# ASIA examples

Small, dependency-free examples for integrating **ASIA (Asia Coin)**, the ERC-20 at
[`0xf519381791c03dd7666c142d4e49fd94d3536011`](https://etherscan.io/token/0xf519381791c03dd7666c142d4e49fd94d3536011) on Ethereum.

| File | What it shows |
| --- | --- |
| [`examples/asia.mjs`](examples/asia.mjs) | Helpers: JSON-RPC calls, unit conversion, balance lookup, payment check |
| [`examples/balance.mjs`](examples/balance.mjs) | Read the ASIA balance of any address |
| [`examples/verify-payment.mjs`](examples/verify-payment.mjs) | Accept ASIA as payment: confirm a transaction sent enough ASIA to your address, with enough confirmations |
| [`tokenlist.json`](tokenlist.json) | ASIA in the [Uniswap token list](https://tokenlists.org) format, for wallets and dapps |

```sh
ETH_RPC_URL=<any Ethereum mainnet RPC> node examples/balance.mjs 0xYourAddress
ETH_RPC_URL=<rpc> node examples/verify-payment.mjs <txHash> <yourAddress> 1000
npm test
```

Node 20 or newer. No packages to install.
