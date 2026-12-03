// Demo data only. Values are illustrative and do not represent live blockchain data.
window.stakflowData = {
  positions: [
    { id: "pos-101", asset: "Ethereum", symbol: "ETH", network: "Ethereum", amount: 2.5, priceUsd: 3200, apy: 3.8, rewardsUsd: 42.5, status: "Active" },
    { id: "pos-102", asset: "Solana", symbol: "SOL", network: "Solana", amount: 18, priceUsd: 145, apy: 6.2, rewardsUsd: 18.2, status: "Active" },
    { id: "pos-103", asset: "Polygon", symbol: "POL", network: "Polygon", amount: 850, priceUsd: 0.72, apy: 4.5, rewardsUsd: 9.75, status: "Unstaking" },
    { id: "pos-104", asset: "Ethereum", symbol: "ETH", network: "Ethereum", amount: 0.75, priceUsd: 3200, apy: 3.8, rewardsUsd: 11.4, status: "Active" }
  ],
  activity: [
    { id: "tx-1", title: "Staking deposit", detail: "2.5 ETH · Ethereum", date: "2026-11-28", amount: "+2.5 ETH", type: "deposit" },
    { id: "tx-2", title: "Rewards received", detail: "SOL · Solana", date: "2026-11-25", amount: "+0.12 SOL", type: "reward" },
    { id: "tx-3", title: "Unstaking requested", detail: "850 POL · Polygon", date: "2026-11-21", amount: "850 POL", type: "unstake" }
  ]
};
