import { useState } from "react";
import "./index.css";
import WalletBar from "./components/WalletBar";
import CreateEscrow from "./components/CreateEscrow";
import ClientDashboard from "./components/ClientDashboard";
import FreelancerDashboard from "./components/FreelancerDashboard";
import { useWallet } from "./hooks/useWallet";
import { TRUSTFLOW_ADDRESS, USDT_ADDRESS } from "./config";

const MODULES = [
  { id: "create", label: "Create Escrow" },
  { id: "client", label: "Client Dashboard" },
  { id: "freelancer", label: "Freelancer Dashboard" },
];

export default function App() {
  const [activeModule, setActiveModule] = useState("create");
  const {
    account,
    balance,
    chainName,
    isConnecting,
    isCorrectNetwork,
    error,
    hasMetaMask,
    connectWallet,
    switchNetwork,
  } = useWallet();

  const connectionReady = account && isCorrectNetwork;

  return (
    <div className="app-shell">
      <WalletBar
        account={account}
        balance={balance}
        chainName={chainName}
        isConnecting={isConnecting}
        isCorrectNetwork={isCorrectNetwork}
        onConnect={connectWallet}
      />

      <main className="hero-card">
        <section className="hero-copy">
          <p className="eyebrow">TrustFlow Escrow dApp</p>
          <h1>Module 4: Freelancer Dashboard</h1>
          <p className="hero-text">
            Freelancers can now load their assigned escrows, track milestone state,
            and submit pending milestones for client review.
          </p>

          <div className="info-card">
            <h3>Connected Contracts</h3>
            <div className="detail-list detail-list--compact">
              <div className="detail-row">
                <span>TrustFlow</span>
                <strong>{TRUSTFLOW_ADDRESS}</strong>
              </div>
              <div className="detail-row">
                <span>MockUSDT</span>
                <strong>{USDT_ADDRESS}</strong>
              </div>
            </div>
          </div>

          <div className="info-card">
            <h3>What this module includes</h3>
            <ul className="feature-list">
              <li>Freelancer dashboard tab alongside create and client modules</li>
              <li>Loads escrows where the connected wallet is the freelancer</li>
              <li>Shows on-chain milestone state for each assigned escrow</li>
              <li>Allows milestone submission only when the milestone is Pending</li>
            </ul>
          </div>
        </section>

        <section className="wallet-panel">
          {!hasMetaMask && (
            <div className="message-box message-box--error">
              MetaMask was not detected. Install the extension, then refresh this page.
            </div>
          )}

          {error && <div className="message-box message-box--error">{error}</div>}

          {!connectionReady ? (
            <>
              <div className="panel-header">
                <h2>Wallet Status</h2>
                <span className="status-pill">Action Needed</span>
              </div>

              <div className="detail-list">
                <div className="detail-row">
                  <span>Connected account</span>
                  <strong>{account || "Not connected"}</strong>
                </div>
                <div className="detail-row">
                  <span>Network</span>
                  <strong>{chainName || "Unknown"}</strong>
                </div>
                <div className="detail-row">
                  <span>Balance</span>
                  <strong>{balance ? `${balance} ETH` : "-"}</strong>
                </div>
                <div className="detail-row">
                  <span>Expected network</span>
                  <strong>Hardhat Local (Chain ID 31337)</strong>
                </div>
              </div>

              <div className="action-row">
                {!account ? (
                  <button
                    className="primary-button"
                    onClick={connectWallet}
                    disabled={isConnecting || !hasMetaMask}
                  >
                    {isConnecting ? "Connecting..." : "Connect MetaMask"}
                  </button>
                ) : (
                  <button
                    className="primary-button"
                    onClick={switchNetwork}
                    disabled={!hasMetaMask}
                  >
                    Switch to Hardhat Local
                  </button>
                )}
              </div>
            </>
          ) : (
            <>
              <nav className="module-tabs" aria-label="Frontend modules">
                {MODULES.map((module) => (
                  <button
                    key={module.id}
                    className={`module-tab ${activeModule === module.id ? "module-tab--active" : ""}`}
                    onClick={() => setActiveModule(module.id)}
                  >
                    {module.label}
                  </button>
                ))}
              </nav>

              {activeModule === "create" && <CreateEscrow account={account} />}
              {activeModule === "client" && <ClientDashboard account={account} />}
              {activeModule === "freelancer" && <FreelancerDashboard account={account} />}
            </>
          )}
        </section>
      </main>
    </div>
  );
}
