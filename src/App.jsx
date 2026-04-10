import { useState, useEffect } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0xD5F7fbFf886E694239C843Ec30f26e6AC37E2e30";

const ABI = [
  { "inputs": [], "stateMutability": "nonpayable", "type": "constructor" },
  { "anonymous": false, "inputs": [{ "indexed": true, "internalType": "address", "name": "owner", "type": "address" }, { "indexed": true, "internalType": "address", "name": "approved", "type": "address" }, { "indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256" }], "name": "Approval", "type": "event" },
  { "anonymous": false, "inputs": [{ "indexed": true, "internalType": "address", "name": "owner", "type": "address" }, { "indexed": true, "internalType": "address", "name": "operator", "type": "address" }, { "indexed": false, "internalType": "bool", "name": "approved", "type": "bool" }], "name": "ApprovalForAll", "type": "event" },
  { "anonymous": false, "inputs": [{ "indexed": true, "internalType": "address", "name": "from", "type": "address" }, { "indexed": true, "internalType": "address", "name": "to", "type": "address" }, { "indexed": true, "internalType": "uint256", "name": "tokenId", "type": "uint256" }], "name": "Transfer", "type": "event" },
  { "inputs": [{ "internalType": "address", "name": "to", "type": "address" }, { "internalType": "uint256", "name": "tokenId", "type": "uint256" }], "name": "approve", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "string", "name": "_uri", "type": "string" }], "name": "mint", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "from", "type": "address" }, { "internalType": "address", "name": "to", "type": "address" }, { "internalType": "uint256", "name": "tokenId", "type": "uint256" }], "name": "safeTransferFrom", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "from", "type": "address" }, { "internalType": "address", "name": "to", "type": "address" }, { "internalType": "uint256", "name": "tokenId", "type": "uint256" }, { "internalType": "bytes", "name": "data", "type": "bytes" }], "name": "safeTransferFrom", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "operator", "type": "address" }, { "internalType": "bool", "name": "approved", "type": "bool" }], "name": "setApprovalForAll", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "from", "type": "address" }, { "internalType": "address", "name": "to", "type": "address" }, { "internalType": "uint256", "name": "tokenId", "type": "uint256" }], "name": "transferFrom", "outputs": [], "stateMutability": "nonpayable", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "owner", "type": "address" }], "name": "balanceOf", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
  { "inputs": [{ "internalType": "uint256", "name": "tokenId", "type": "uint256" }], "name": "getApproved", "outputs": [{ "internalType": "address", "name": "", "type": "address" }], "stateMutability": "view", "type": "function" },
  { "inputs": [{ "internalType": "address", "name": "owner", "type": "address" }, { "internalType": "address", "name": "operator", "type": "address" }], "name": "isApprovedForAll", "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }], "stateMutability": "view", "type": "function" },
  { "inputs": [], "name": "name", "outputs": [{ "internalType": "string", "name": "", "type": "string" }], "stateMutability": "view", "type": "function" },
  { "inputs": [{ "internalType": "uint256", "name": "tokenId", "type": "uint256" }], "name": "ownerOf", "outputs": [{ "internalType": "address", "name": "", "type": "address" }], "stateMutability": "view", "type": "function" },
  { "inputs": [{ "internalType": "bytes4", "name": "interfaceId", "type": "bytes4" }], "name": "supportsInterface", "outputs": [{ "internalType": "bool", "name": "", "type": "bool" }], "stateMutability": "view", "type": "function" },
  { "inputs": [], "name": "symbol", "outputs": [{ "internalType": "string", "name": "", "type": "string" }], "stateMutability": "view", "type": "function" },
  { "inputs": [], "name": "nextTokenId", "outputs": [{ "internalType": "uint256", "name": "", "type": "uint256" }], "stateMutability": "view", "type": "function" },
  { "inputs": [{ "internalType": "uint256", "name": "_tokenId", "type": "uint256" }], "name": "tokenURI", "outputs": [{ "internalType": "string", "name": "", "type": "string" }], "stateMutability": "view", "type": "function" }
];

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;600;800&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --bg: #080810;
    --surface: #0f0f1a;
    --surface2: #16162a;
    --border: #2a2a4a;
    --accent: #7c3aed;
    --accent2: #06b6d4;
    --accent3: #f59e0b;
    --text: #e2e8f0;
    --muted: #64748b;
    --success: #10b981;
    --glow: rgba(124,58,237,0.4);
    --glow2: rgba(6,182,212,0.3);
  }

  body {
    background: var(--bg);
    color: var(--text);
    font-family: 'Syne', sans-serif;
    min-height: 100vh;
    overflow-x: hidden;
  }

  .app {
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 40px 20px 80px;
    position: relative;
  }

  /* Animated background grid */
  .app::before {
    content: '';
    position: fixed;
    inset: 0;
    background-image:
      linear-gradient(rgba(124,58,237,0.04) 1px, transparent 1px),
      linear-gradient(90deg, rgba(124,58,237,0.04) 1px, transparent 1px);
    background-size: 40px 40px;
    pointer-events: none;
    z-index: 0;
  }

  /* Radial glows */
  .app::after {
    content: '';
    position: fixed;
    top: -200px;
    left: 50%;
    transform: translateX(-50%);
    width: 800px;
    height: 600px;
    background: radial-gradient(ellipse, rgba(124,58,237,0.12) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }

  .glow-orb {
    position: fixed;
    bottom: -100px;
    right: -100px;
    width: 500px;
    height: 500px;
    background: radial-gradient(ellipse, rgba(6,182,212,0.08) 0%, transparent 70%);
    pointer-events: none;
    z-index: 0;
  }

  .container {
    width: 100%;
    max-width: 560px;
    position: relative;
    z-index: 1;
  }

  /* Header */
  .header {
    text-align: center;
    margin-bottom: 48px;
    animation: fadeDown 0.6s ease both;
  }

  .header-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(124,58,237,0.15);
    border: 1px solid rgba(124,58,237,0.3);
    border-radius: 100px;
    padding: 6px 16px;
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    color: #a78bfa;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    margin-bottom: 20px;
  }

  .header-badge::before {
    content: '';
    width: 6px; height: 6px;
    border-radius: 50%;
    background: #7c3aed;
    box-shadow: 0 0 8px #7c3aed;
    animation: pulse 2s ease infinite;
  }

  .header h1 {
    font-size: clamp(36px, 6vw, 52px);
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.02em;
    background: linear-gradient(135deg, #e2e8f0 0%, #a78bfa 50%, #06b6d4 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 12px;
  }

  .header p {
    color: var(--muted);
    font-size: 15px;
    font-weight: 400;
  }

  /* Card */
  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 20px;
    padding: 32px;
    margin-bottom: 20px;
    position: relative;
    overflow: hidden;
    animation: fadeUp 0.6s ease both;
  }

  .card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(124,58,237,0.6), rgba(6,182,212,0.6), transparent);
  }

  .card-label {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--muted);
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .card-label::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--border);
  }

  /* Wallet button */
  .wallet-btn {
    width: 100%;
    padding: 16px 24px;
    border-radius: 14px;
    border: 1px solid var(--border);
    background: var(--surface2);
    color: var(--text);
    font-family: 'Syne', sans-serif;
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
  }

  .wallet-btn:hover {
    border-color: var(--accent);
    box-shadow: 0 0 20px var(--glow);
    transform: translateY(-1px);
  }

  .wallet-btn.connected {
    border-color: rgba(16,185,129,0.4);
    background: rgba(16,185,129,0.06);
  }

  .wallet-icon {
    width: 36px; height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, var(--accent), var(--accent2));
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }

  .wallet-info { flex: 1; text-align: left; }
  .wallet-info-title { font-size: 13px; color: var(--muted); font-weight: 400; margin-bottom: 2px; }
  .wallet-info-addr { font-family: 'Space Mono', monospace; font-size: 13px; }

  .wallet-status {
    width: 8px; height: 8px;
    border-radius: 50%;
    background: var(--muted);
  }

  .wallet-status.online {
    background: var(--success);
    box-shadow: 0 0 8px var(--success);
    animation: pulse 2s ease infinite;
  }

  /* Input */
  .input-wrapper {
    position: relative;
    margin-bottom: 16px;
  }

  .input-label {
    font-family: 'Space Mono', monospace;
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    display: block;
    margin-bottom: 10px;
  }

  .cid-input {
    width: 100%;
    padding: 16px 20px;
    border-radius: 14px;
    border: 1px solid var(--border);
    background: var(--surface2);
    color: var(--text);
    font-family: 'Space Mono', monospace;
    font-size: 13px;
    outline: none;
    transition: all 0.2s ease;
  }

  .cid-input::placeholder { color: var(--muted); }

  .cid-input:focus {
    border-color: var(--accent);
    box-shadow: 0 0 0 3px rgba(124,58,237,0.15);
  }

  /* Mint button */
  .mint-btn {
    width: 100%;
    padding: 18px 24px;
    border-radius: 14px;
    border: none;
    background: linear-gradient(135deg, #7c3aed, #6d28d9);
    color: white;
    font-family: 'Syne', sans-serif;
    font-size: 16px;
    font-weight: 700;
    letter-spacing: 0.02em;
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
  }

  .mint-btn::before {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(135deg, rgba(255,255,255,0.1), transparent);
    opacity: 0;
    transition: opacity 0.2s;
  }

  .mint-btn:hover:not(:disabled)::before { opacity: 1; }

  .mint-btn:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 30px var(--glow);
  }

  .mint-btn:active:not(:disabled) { transform: translateY(0); }

  .mint-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  /* Spinner */
  .spinner {
    width: 18px; height: 18px;
    border: 2px solid rgba(255,255,255,0.3);
    border-top-color: white;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    flex-shrink: 0;
  }

  /* Progress steps */
  .mint-steps {
    display: flex;
    gap: 8px;
    margin-bottom: 20px;
  }

  .step {
    flex: 1;
    height: 3px;
    border-radius: 2px;
    background: var(--border);
    transition: background 0.4s ease;
    overflow: hidden;
  }

  .step.active {
    background: linear-gradient(90deg, var(--accent), var(--accent2));
    animation: shimmer 1.5s ease infinite;
  }

  .step.done { background: var(--success); }

  /* Result card */
  .result-card {
    background: var(--surface);
    border: 1px solid rgba(16,185,129,0.2);
    border-radius: 20px;
    overflow: hidden;
    animation: fadeUp 0.5s ease both;
    position: relative;
    z-index: 1;
  }

  .result-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 1px;
    background: linear-gradient(90deg, transparent, rgba(16,185,129,0.6), transparent);
  }

  .nft-image-wrap {
    position: relative;
    background: var(--surface2);
    aspect-ratio: 1;
    overflow: hidden;
  }

  .nft-image-wrap img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }

  .nft-image-wrap:hover img { transform: scale(1.03); }

  .nft-image-overlay {
    position: absolute;
    inset: 0;
    background: linear-gradient(to top, rgba(8,8,16,0.8) 0%, transparent 50%);
    pointer-events: none;
  }

  .nft-badge {
    position: absolute;
    top: 16px; right: 16px;
    background: rgba(8,8,16,0.8);
    border: 1px solid rgba(124,58,237,0.4);
    border-radius: 8px;
    padding: 6px 12px;
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    color: #a78bfa;
    backdrop-filter: blur(8px);
  }

  .nft-id-overlay {
    position: absolute;
    bottom: 16px; left: 16px;
    font-family: 'Space Mono', monospace;
    font-size: 22px;
    font-weight: 700;
    color: white;
    text-shadow: 0 2px 8px rgba(0,0,0,0.5);
  }

  .result-info {
    padding: 24px;
  }

  .verified-row {
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 20px;
    padding-bottom: 20px;
    border-bottom: 1px solid var(--border);
  }

  .verified-icon {
    width: 36px; height: 36px;
    border-radius: 10px;
    background: rgba(16,185,129,0.15);
    border: 1px solid rgba(16,185,129,0.3);
    display: flex; align-items: center; justify-content: center;
    font-size: 18px;
    flex-shrink: 0;
  }

  .verified-text h3 {
    font-size: 14px;
    font-weight: 700;
    color: var(--success);
    margin-bottom: 2px;
  }

  .verified-text p {
    font-size: 12px;
    color: var(--muted);
    font-family: 'Space Mono', monospace;
  }

  .detail-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid rgba(42,42,74,0.5);
  }

  .detail-row:last-child { border-bottom: none; }

  .detail-key {
    font-family: 'Space Mono', monospace;
    font-size: 10px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--muted);
    flex-shrink: 0;
    padding-top: 2px;
  }

  .detail-val {
    font-family: 'Space Mono', monospace;
    font-size: 12px;
    color: var(--text);
    text-align: right;
    word-break: break-all;
  }

  .detail-val a {
    color: var(--accent2);
    text-decoration: none;
    transition: color 0.2s;
  }

  .detail-val a:hover { color: #67e8f9; }

  .token-id-pill {
    background: linear-gradient(135deg, rgba(124,58,237,0.2), rgba(6,182,212,0.2));
    border: 1px solid rgba(124,58,237,0.3);
    border-radius: 8px;
    padding: 4px 12px;
    font-size: 14px;
    font-weight: 700;
    color: #a78bfa;
  }

  /* Animations */
  @keyframes fadeDown {
    from { opacity: 0; transform: translateY(-20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes fadeUp {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
  }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @keyframes shimmer {
    0% { background-position: -200% center; }
    100% { background-position: 200% center; }
  }

  @keyframes gradientShift {
    0%, 100% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
`;

function App() {
  const [cid, setCid] = useState("");
  const [signer, setSigner] = useState(null);
  const [walletAddress, setWalletAddress] = useState("");
  const [nftURL, setNftURL] = useState("");
  const [imageURL, setImageURL] = useState("");
  const [tokenDetails, setTokenDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0); // 0=idle, 1=tx, 2=confirm, 3=done

  useEffect(() => {
    const styleEl = document.createElement("style");
    styleEl.textContent = styles;
    document.head.appendChild(styleEl);
    return () => document.head.removeChild(styleEl);
  }, []);

  async function connectWallet() {
    if (!window.ethereum) { alert("Please install MetaMask!"); return; }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []);
      const s = await provider.getSigner();
      const addr = await s.getAddress();
      setSigner(s);
      setWalletAddress(addr);
    } catch (err) {
      console.error(err);
      alert("Wallet connection failed.");
    }
  }

  async function mintNFT() {
    try {
      if (!signer) { alert("Connect your wallet first!"); return; }
      if (!cid)    { alert("Enter a Metadata CID!");     return; }

      setLoading(true);
      setStep(1);
      setTokenDetails(null);
      setNftURL("");
      setImageURL("");

      const url = cid.startsWith("http")
        ? cid
        : `https://gateway.pinata.cloud/ipfs/${cid}`;

      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

      const tx = await contract.mint(url);
      setStep(2);
      await tx.wait();
      setStep(3);

      const idRaw = await contract.nextTokenId();
      const nftId = Number(idRaw) - 1;

      const [owner, metadataURL] = await Promise.all([
        contract.ownerOf(nftId),
        contract.tokenURI(nftId),
      ]);

      setTokenDetails({ tokenId: nftId, owner, tokenURI: metadataURL });
      setNftURL(metadataURL);

      try {
        const response = await fetch(metadataURL);
        const data = await response.json();
        if (data.image) {
          const imgUrl = data.image.startsWith("ipfs://")
            ? `https://gateway.pinata.cloud/ipfs/${data.image.replace("ipfs://", "")}`
            : data.image;
          setImageURL(imgUrl);
        }
      } catch (_) {
        setImageURL(metadataURL);
      }

    } catch (error) {
      console.error(error);
      alert(error.reason || error.message || "An error occurred");
      setStep(0);
    } finally {
      setLoading(false);
    }
  }

  const short = (addr) => addr ? `${addr.slice(0,6)}...${addr.slice(-4)}` : "";

  return (
    <div className="app">
      <div className="glow-orb" />
      <div className="container">

        {/* Header */}
        <div className="header">
          <div className="header-badge">ERC-721 · Ethereum Testnet</div>
          <h1>Mint Your NFT</h1>
          <p>Upload to IPFS, paste your CID, and mint on-chain.</p>
        </div>

        {/* Wallet Card */}
        <div className="card" style={{ animationDelay: "0.1s" }}>
          <div className="card-label">01 — Wallet</div>
          <button className={`wallet-btn ${walletAddress ? "connected" : ""}`} onClick={connectWallet}>
            <div className="wallet-icon">🦊</div>
            <div className="wallet-info">
              <div className="wallet-info-title">{walletAddress ? "Connected via MetaMask" : "Connect MetaMask"}</div>
              <div className="wallet-info-addr">
                {walletAddress ? short(walletAddress) : "Click to connect"}
              </div>
            </div>
            <div className={`wallet-status ${walletAddress ? "online" : ""}`} />
          </button>
        </div>

        {/* Mint Card */}
        <div className="card" style={{ animationDelay: "0.2s" }}>
          <div className="card-label">02 — Mint</div>

          {loading && (
            <div className="mint-steps" style={{ marginBottom: "20px" }}>
              <div className={`step ${step >= 1 ? (step > 1 ? "done" : "active") : ""}`} />
              <div className={`step ${step >= 2 ? (step > 2 ? "done" : "active") : ""}`} />
              <div className={`step ${step >= 3 ? "done" : ""}`} />
            </div>
          )}

          <label className="input-label">Metadata CID or IPFS URL</label>
          <div className="input-wrapper">
            <input
              className="cid-input"
              type="text"
              placeholder="Qm... or https://gateway.pinata.cloud/ipfs/..."
              value={cid}
              onChange={(e) => setCid(e.target.value)}
            />
          </div>

          <button className="mint-btn" onClick={mintNFT} disabled={loading}>
            {loading ? (
              <>
                <div className="spinner" />
                {step === 1 && "Awaiting signature…"}
                {step === 2 && "Confirming on-chain…"}
                {step === 3 && "Fetching token data…"}
              </>
            ) : (
              <> ✦ Mint NFT </>
            )}
          </button>
        </div>

        {/* Result */}
        {tokenDetails && (
          <div className="result-card">
            {imageURL && (
              <div className="nft-image-wrap">
                <img src={imageURL} alt="NFT" />
                <div className="nft-image-overlay" />
                <div className="nft-badge">✦ On-Chain</div>
                <div className="nft-id-overlay">#{tokenDetails.tokenId}</div>
              </div>
            )}

            <div className="result-info">
              <div className="verified-row">
                <div className="verified-icon">✅</div>
                <div className="verified-text">
                  <h3>Successfully Minted</h3>
                  <p>
                    {walletAddress && tokenDetails.owner.toLowerCase() === walletAddress.toLowerCase()
                      ? "This NFT belongs to you"
                      : "Verified on-chain"}
                  </p>
                </div>
              </div>

              <div className="detail-row">
                <span className="detail-key">Token ID</span>
                <span className="detail-val">
                  <span className="token-id-pill">#{tokenDetails.tokenId}</span>
                </span>
              </div>

              <div className="detail-row">
                <span className="detail-key">Owner</span>
                <span className="detail-val">{short(tokenDetails.owner)}</span>
              </div>

              <div className="detail-row">
                <span className="detail-key">Contract</span>
                <span className="detail-val">{short(CONTRACT_ADDRESS)}</span>
              </div>

              <div className="detail-row">
                <span className="detail-key">Metadata</span>
                <span className="detail-val">
                  <a href={tokenDetails.tokenURI} target="_blank" rel="noreferrer">
                    View on IPFS ↗
                  </a>
                </span>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;