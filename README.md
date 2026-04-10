# NFT Minter — React Frontend

A clean React.js frontend for the `MyNFT` ERC-721 contract.

## Setup

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Usage

1. **Deploy the contract** on Remix/Hardhat and copy the contract address.
2. **Connect MetaMask** using the "Connect Wallet" button.
3. **Paste your contract address** in the Contract Address field.
4. **Enter the IPFS CID** of your token metadata (e.g. `QmXyz...` or `bafyrei...`).
5. Click **Mint** and approve the transaction in MetaMask.
6. The minted NFT card appears below with:
   - Live image preview from IPFS gateway
   - Token ID (parsed from Transfer event)
   - Links to IPFS image, metadata, and Etherscan transaction

## Notes

- Your wallet must be the **contract owner** (deployer) since `mint()` uses `onlyOwner`.
- CIDs are auto-prefixed with `ipfs://` when calling the contract.
- Images are loaded via `https://ipfs.io/ipfs/` gateway.
- Works on any EVM network (Ethereum, Sepolia, Polygon, Hardhat local, etc.).
"# nft-minting" 
