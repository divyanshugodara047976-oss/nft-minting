import { useState, useCallback } from 'react';
import { ethers } from 'ethers';
import styles from './App.module.css';

const CONTRACT_ABI = [
  "function mint(string memory _uri) public",
  "function tokenURI(uint256 _tokenId) public view returns (string memory)",
  "function nextTokenId() public view returns (uint256)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)"
];

const CONTRACT_ADDRESS = "0xac1AA46a9f56B6E4684C92455c8360d2d9f0CB0d";

const CHAIN_NAMES = {
  1n: 'Ethereum', 5n: 'Goerli', 11155111n: 'Sepolia',
  137n: 'Polygon', 80001n: 'Mumbai', 56n: 'BSC',
  97n: 'BSC Testnet', 31337n: 'Hardhat', 1337n: 'Localhost'
};

function truncate(str, a = 6, b = 4) {
  if (!str) return '';
  return str.slice(0, a) + '...' + str.slice(-b);
}

function cidToGateway(cid) {
  const clean = cid.replace('ipfs://', '');
  return `https://ipfs.io/ipfs/${clean}`;
}

function StatusBadge({ status, message }) {
  if (!status) return null;
  return (
    <div className={`${styles.status} ${styles['status_' + status]}`}>
      {status === 'loading' && <span className={styles.spinner} />}
      <span>{message}</span>
    </div>
  );
}

function NFTCard({ nft, index }) {
  const [imgErr, setImgErr] = useState(false);
  const imgUrl = cidToGateway(nft.cid);

  return (
    <div className={styles.nftCard} style={{ animationDelay: `${index * 60}ms` }}>
      <div className={styles.nftThumb}>
        {!imgErr ? (
          <img src={imgUrl} alt={`NFT #${nft.tokenId}`} onError={() => setImgErr(true)} />
        ) : (
          <div className={styles.thumbPlaceholder}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
        )}
      </div>

      <div className={styles.nftBody}>
        <div className={styles.nftHeader}>
          <span className={styles.tokenBadge}>Token #{nft.tokenId}</span>
          <span className={styles.nftTimestamp}>{nft.timestamp}</span>
        </div>

        <div className={styles.nftMeta}>
          <div className={styles.metaRow}>
            <span className={styles.metaLabel}>CID</span>
            <span className={styles.metaValue}>{truncate(nft.cid.replace('ipfs://', ''), 14, 8)}</span>
          </div>
          <div className={styles.metaRow}>
            <span className={styles.metaLabel}>Tx</span>
            <span className={styles.metaValue}>{truncate(nft.txHash, 10, 8)}</span>
          </div>
        </div>

        <div className={styles.nftLinks}>
          <a href={imgUrl} target="_blank" rel="noreferrer" className={styles.linkBtn}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            IPFS Image
          </a>
          <a href={`https://ipfs.io/ipfs/${nft.cid.replace('ipfs://', '')}`} target="_blank" rel="noreferrer" className={styles.linkBtn}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Metadata
          </a>
          <a href={`https://etherscan.io/tx/${nft.txHash}`} target="_blank" rel="noreferrer" className={styles.linkBtn}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 13v6a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
            Etherscan
          </a>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [account, setAccount] = useState(null);
  const [chainName, setChainName] = useState('');
  const [cid, setCid] = useState('');
  const [status, setStatus] = useState(null);
  const [minted, setMinted] = useState([]);
  const [minting, setMinting] = useState(false);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setStatus({ type: 'error', message: 'No wallet detected. Install MetaMask to continue.' });
      return;
    }
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      const network = await provider.getNetwork();
      const name = CHAIN_NAMES[network.chainId] || `Chain ${network.chainId}`;
      setAccount(addr);
      setChainName(name);
      setStatus(null);
      window.ethereum.on('accountsChanged', () => { setAccount(null); setChainName(''); });
    } catch (e) {
      setStatus({ type: 'error', message: e.message || 'Connection failed.' });
    }
  }, []);

  const disconnect = () => { setAccount(null); setChainName(''); setStatus(null); };

  const mint = useCallback(async () => {
    if (!cid.trim()) { setStatus({ type: 'error', message: 'Enter a valid IPFS CID.' }); return; }
    setMinting(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      const uri = cid.startsWith('ipfs://') ? cid : `ipfs://${cid}`;

      let tokenIdBefore = null;
      try { tokenIdBefore = await contract.nextTokenId(); } catch (_) {}

      setStatus({ type: 'loading', message: 'Waiting for wallet approval…' });
      const tx = await contract.mint(uri);
      setStatus({ type: 'loading', message: 'Transaction submitted. Confirming on chain…' });
      const receipt = await tx.wait();

      let tokenId = tokenIdBefore !== null ? tokenIdBefore.toString() : '?';
      for (const log of receipt.logs) {
        try {
          const parsed = contract.interface.parseLog(log);
          if (parsed?.name === 'Transfer') { tokenId = parsed.args[2].toString(); break; }
        } catch (_) {}
      }

      const now = new Date();
      const timestamp = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setMinted(prev => [{ tokenId, cid: uri, txHash: tx.hash, timestamp }, ...prev]);
      setStatus({ type: 'success', message: `NFT #${tokenId} minted successfully!` });
      setCid('');
    } catch (e) {
      const msg = e.reason || e.message || 'Transaction failed.';
      setStatus({ type: 'error', message: msg.slice(0, 140) });
    } finally {
      setMinting(false);
    }
  }, [cid]);

  return (
    <div className={styles.page}>
      <div className={styles.gridBg} aria-hidden />
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.logoGroup}>
            <h1 className={styles.logo}>MyNFT</h1>
            <span className={styles.ticker}>MNFT</span>
          </div>
          {account ? (
            <div className={styles.walletPill}>
              <span className={styles.dot} />
              <span className={styles.walletAddr}>{truncate(account)}</span>
              <span className={styles.chainTag}>{chainName}</span>
              <button className={styles.disconnectBtn} onClick={disconnect}>✕</button>
            </div>
          ) : (
            <button className={styles.connectBtn} onClick={connect}>Connect Wallet</button>
          )}
        </header>

        <main className={styles.main}>
          <div className={styles.hero}>
            <h2 className={styles.heroTitle}>Mint your<br /><em>NFT on-chain.</em></h2>
            <p className={styles.heroSub}>Enter an IPFS CID to mint a token to your wallet.</p>
          </div>

          <div className={styles.mintPanel}>
            <div className={styles.contractBadge}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 9h6M9 12h6M9 15h4"/></svg>
              <span>Contract</span>
              <code>{CONTRACT_ADDRESS.slice(0, 8)}...{CONTRACT_ADDRESS.slice(-6)}</code>
            </div>

            <div className={styles.panelLabel}>IPFS CID</div>
            <div className={styles.mintRow}>
              <input
                className={styles.input}
                type="text"
                placeholder="QmXyz... or bafyrei..."
                value={cid}
                onChange={e => setCid(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !minting && account && mint()}
              />
              <button className={styles.mintBtn} onClick={mint} disabled={!account || minting}>
                {minting ? <span className={styles.spinner} /> : null}
                {minting ? 'Minting…' : 'Mint'}
              </button>
            </div>
            {!account && <p className={styles.walletHint}>Connect your wallet to mint.</p>}
          </div>

          <StatusBadge status={status?.type} message={status?.message} />

          {minted.length > 0 && (
            <section className={styles.gallery}>
              <div className={styles.galleryHeader}>
                <span className={styles.galleryTitle}>Minted this session</span>
                <span className={styles.galleryCount}>{minted.length}</span>
              </div>
              <div className={styles.nftGrid}>
                {minted.map((nft, i) => <NFTCard key={nft.txHash} nft={nft} index={i} />)}
              </div>
            </section>
          )}

          {minted.length === 0 && (
            <div className={styles.emptyState}>
              <div className={styles.emptyIcon}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <rect x="3" y="3" width="18" height="18" rx="3" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
              </div>
              <p>Your minted NFTs will appear here.</p>
            </div>
          )}
        </main>

        <footer className={styles.footer}>
          <span>ERC-721 · OpenZeppelin · IPFS</span>
        </footer>
      </div>
    </div>
  );
}