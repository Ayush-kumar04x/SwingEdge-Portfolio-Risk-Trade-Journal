const API_BASE = (window.location.protocol === "file:" || (window.location.hostname === "localhost" && window.location.port !== "8080"))
    ? "http://localhost:8080/api"
    : "/api";
let currentUser = null;
let allUserTrades = [];
let lastCalcData = null;

document.addEventListener("DOMContentLoaded", () => {
    const savedUser = localStorage.getItem("swingedge_user");
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    }
});

function switchAuthTab(tab) {
    document.getElementById("authError").classList.add("hidden");
    if (tab === "login") {
        document.getElementById("tabLogin").classList.add("active");
        document.getElementById("tabRegister").classList.remove("active");
        document.getElementById("loginForm").classList.remove("hidden");
        document.getElementById("registerForm").classList.add("hidden");
    } else {
        document.getElementById("tabRegister").classList.add("active");
        document.getElementById("tabLogin").classList.remove("active");
        document.getElementById("registerForm").classList.remove("hidden");
        document.getElementById("loginForm").classList.add("hidden");
    }
}

function showAuthError(msg) {
    const errEl = document.getElementById("authError");
    errEl.textContent = msg;
    errEl.classList.remove("hidden");
}

async function handleLogin(event) {
    event.preventDefault();
    const username = document.getElementById("loginUsername").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {
        const res = await fetch(`${API_BASE}/users/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (!res.ok) {
            showAuthError(data.message ? data.message : "Login failed.");
            return;
        }
        currentUser = data;
        localStorage.setItem("swingedge_user", JSON.stringify(currentUser));
        showDashboard();
    } catch (err) {
        showAuthError("Cannot connect to backend server.");
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const payload = {
        username: document.getElementById("regUsername").value.trim(),
        password: document.getElementById("regPassword").value,
        totalCapital: parseFloat(document.getElementById("regCapital").value),
        riskPerTradePct: parseFloat(document.getElementById("regRiskPct").value)
    };

    try {
        const res = await fetch(`${API_BASE}/users/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
            showAuthError(data.message ? data.message : "Registration failed.");
            return;
        }
        currentUser = data;
        localStorage.setItem("swingedge_user", JSON.stringify(currentUser));
        showDashboard();
    } catch (err) {
        showAuthError("Cannot connect to backend server.");
    }
}

function logout() {
    currentUser = null;
    localStorage.removeItem("swingedge_user");
    document.getElementById("dashboardSection").classList.add("hidden");
    document.getElementById("authSection").classList.remove("hidden");
}

function showDashboard() {
    document.getElementById("authSection").classList.add("hidden");
    document.getElementById("dashboardSection").classList.remove("hidden");
    loadDashboard();
}

async function loadDashboard() {
    if (!currentUser) return;
    await Promise.all([
        fetchUserProfile(currentUser.userId),
        fetchAnalytics(currentUser.userId),
        fetchStrategyAnalytics(currentUser.userId),
        fetchTrades(currentUser.userId)
    ]);
}

async function fetchUserProfile(userId) {
    try {
        const res = await fetch(`${API_BASE}/users/${userId}`);
        if (!res.ok) return;
        currentUser = await res.json();
        localStorage.setItem("swingedge_user", JSON.stringify(currentUser));

        document.getElementById("displayUsername").textContent = currentUser.username;
        document.getElementById("kpiCapital").textContent = `₹${currentUser.totalCapital.toLocaleString("en-IN")}`;
        document.getElementById("kpiDefaultRisk").textContent = `Risk Rule: ${currentUser.riskPerTradePct} pct / trade`;
        document.getElementById("calcCapital").value = currentUser.totalCapital;
        document.getElementById("calcRiskPct").value = currentUser.riskPerTradePct;
    } catch (err) {
        console.error(err);
    }
}

async function fetchAnalytics(userId) {
    try {
        const res = await fetch(`${API_BASE}/trades/analytics/${userId}`);
        const stats = await res.json();

        const pnlEl = document.getElementById("kpiNetPnL");
        pnlEl.textContent = `${stats.totalNetPnL >= 0 ? "+" : ""}₹${stats.totalNetPnL.toLocaleString("en-IN")}`;
        pnlEl.className = "kpi-value " + (stats.totalNetPnL >= 0 ? "positive" : "negative");

        document.getElementById("kpiWinRate").textContent = `${stats.winRatePct}%`;
        document.getElementById("kpiRecord").textContent = `${stats.totalClosedTrades} Closed (${stats.winningTrades}W / ${stats.losingTrades}L)`;

        document.getElementById("kpiDeployed").textContent = `₹${stats.deployedCapital.toLocaleString("en-IN")}`;
        document.getElementById("kpiOpenRisk").textContent = `${stats.openPositionsCount} Open - Risk at SL: ₹${stats.openRiskAtStake.toLocaleString("en-IN")}`;
    } catch (err) {
        console.error(err);
    }
}

async function fetchStrategyAnalytics(userId) {
    try {
        const res = await fetch(`${API_BASE}/trades/strategies/${userId}`);
        const rows = await res.json();
        const tbody = document.getElementById("strategyTableBody");

        if (rows.length === 0) {
            tbody.innerHTML = `<tr><td colspan="5" class="table-status-msg">No closed trades yet. Close a trade to compare setup performance.</td></tr>`;
            return;
        }

        tbody.innerHTML = rows.map(s => `
            <tr>
                <td><strong>${s.strategyName}</strong></td>
                <td>${s.totalTrades}</td>
                <td>${s.wins}</td>
                <td>${s.winRatePct}%</td>
                <td class="${s.netPnL >= 0 ? 'positive' : 'negative'}">${s.netPnL >= 0 ? '+' : ''}₹${s.netPnL.toLocaleString("en-IN")}</td>
            </tr>
        `).join("");
    } catch (err) {
        console.error(err);
    }
}

async function fetchTrades(userId) {
    try {
        const res = await fetch(`${API_BASE}/trades/user/${userId}`);
        allUserTrades = await res.json();
        renderFilteredTrades();
    } catch (err) {
        console.error(err);
    }
}

function renderFilteredTrades() {
    const filter = document.getElementById("statusFilter").value;
    const tbody = document.getElementById("tradesTableBody");

    const filtered = allUserTrades.filter(t => {
        if (filter === "ALL") return true;
        return t.status === filter;
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="12" class="table-status-msg">No trades match this filter.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.slice().reverse().map((t, index) => {
        const displayNum = filtered.length - index;
        const isClosed = t.status === "CLOSED";
        const pnl = isClosed ? ((t.exitPrice - t.entryPrice) * t.quantity) : null;
        const pnlText = isClosed
            ? `<span class="${pnl >= 0 ? 'positive' : 'negative'}">${pnl >= 0 ? '+' : ''}₹${pnl.toFixed(2)}</span>`
            : "-";

        return `
            <tr>
                <td>#${displayNum}</td>
                <td>${t.entryDate}</td>
                <td><strong>${t.stockSymbol}</strong></td>
                <td>${t.strategyName}</td>
                <td>₹${t.entryPrice}</td>
                <td>₹${t.stopLoss}</td>
                <td>₹${t.targetPrice}</td>
                <td>${t.quantity}</td>
                <td>${isClosed ? "₹" + t.exitPrice : "-"}</td>
                <td>${pnlText}</td>
                <td><span class="badge ${isClosed ? 'badge-closed' : 'badge-open'}">${t.status}</span></td>
                <td>
                    ${!isClosed ? `<button class="btn-close-trade" onclick="promptCloseTrade(${t.tradeId})">Close</button>` : ""}
                    <button class="btn-del-trade" onclick="deleteTrade(${t.tradeId})" title="Delete">&times;</button>
                </td>
            </tr>
        `;
 .   }).join("");
}
function openCapitalModal() {
    document.getElementById("editCapitalInput").value = currentUser.totalCapital;
    document.getElementById("editRiskInput").value = currentUser.riskPerTradePct;
    document.getElementById("capitalModal").classList.remove("hidden");
}

function closeCapitalModal() {
    document.getElementById("capitalModal").classList.add("hidden");
}

async function saveUpdatedCapital(event) {
    event.preventDefault();
    const newCapital = parseFloat(document.getElementById("editCapitalInput").value);
    const newRisk = parseFloat(document.getElementById("editRiskInput").value);

    try {
        const res = await fetch(`${API_BASE}/users/${currentUser.userId}/capital?totalCapital=${newCapital}&riskPerTradePct=${newRisk}`, {
            method: "PUT"
        });
        if (res.ok) {
            closeCapitalModal();
            await loadDashboard();
        }
    } catch (err) {
        alert("Failed to update capital.");
    }
}

async function calculateRisk(event) {
    event.preventDefault();
    const payload = {
        totalCapital: parseFloat(document.getElementById("calcCapital").value),
        riskPct: parseFloat(document.getElementById("calcRiskPct").value),
        entryPrice: parseFloat(document.getElementById("calcEntry").value),
        stopLoss: parseFloat(document.getElementById("calcSL").value),
        targetPrice: parseFloat(document.getElementById("calcTarget").value)
    };

    try {
        const res = await fetch(`${API_BASE}/risk/calculate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!res.ok) {
            alert("Entry price and Stop Loss cannot be equal.");
            return;
        }

        const data = await res.json();
        lastCalcData = { ...payload, recommendedQuantity: data.recommendedQuantity };

        document.getElementById("resQty").textContent = `${data.recommendedQuantity} shares`;
        document.getElementById("resRR").textContent = `1 : ${data.riskRewardRatio}`;
        document.getElementById("resMaxRisk").textContent = `₹${data.maxRiskAmount.toLocaleString("en-IN")}`;
        document.getElementById("resCapReq").textContent = `₹${data.capitalRequired.toLocaleString("en-IN")}`;
    } catch (err) {
        alert("Error calculating position size.");
    }
}

function copyToTradeForm() {
    if (!lastCalcData) {
        alert("Calculate a position size first!");
        return;
    }
    document.getElementById("tradeEntry").value = lastCalcData.entryPrice;
    document.getElementById("tradeSL").value = lastCalcData.stopLoss;
    document.getElementById("tradeTarget").value = lastCalcData.targetPrice;
    document.getElementById("tradeQty").value = lastCalcData.recommendedQuantity;
}

async function logTrade(event) {
    event.preventDefault();
    const payload = {
        userId: currentUser.userId,
        stockSymbol: document.getElementById("tradeSymbol").value.toUpperCase().trim(),
        strategyName: document.getElementById("tradeStrategy").value,
        entryPrice: parseFloat(document.getElementById("tradeEntry").value),
        stopLoss: parseFloat(document.getElementById("tradeSL").value),
        targetPrice: parseFloat(document.getElementById("tradeTarget").value),
        quantity: parseInt(document.getElementById("tradeQty").value),
        notes: document.getElementById("tradeNotes").value
    };

    try {
        const res = await fetch(`${API_BASE}/trades`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (res.ok) {
            document.getElementById("tradeForm").reset();
            await loadDashboard();
        }
    } catch (err) {
        alert("Server error while logging trade.");
    }
}

async function promptCloseTrade(tradeId) {
    const exitPrice = prompt(`Enter exit price (₹) for Trade #${tradeId}:`);
    if (exitPrice === null) return;
    if (exitPrice.trim() === "") return;
    if (isNaN(exitPrice)) return;

    try {
        const res = await fetch(`${API_BASE}/trades/${tradeId}/close?exitPrice=${parseFloat(exitPrice)}`, {
            method: "PUT"
        });
        if (res.ok) await loadDashboard();
    } catch (err) {
        alert("Server error while closing trade.");
    }
}

async function deleteTrade(tradeId) {
    if (!confirm(`Delete Trade #${tradeId} permanently?`)) return;
    try {
        const res = await fetch(`${API_BASE}/trades/${tradeId}`, { method: "DELETE" });
        if (res.ok) await loadDashboard();
    } catch (err) {
        alert("Server error while deleting trade.");
    }
}

function exportTradesCSV() {
    if (allUserTrades.length === 0) {
        alert("No trades to export.");
        return;
    }
    const headers = ["TradeID", "EntryDate", "Symbol", "Strategy", "EntryPrice", "StopLoss", "TargetPrice", "Quantity", "ExitPrice", "Status", "Notes"];
    const rows = allUserTrades.map(t => [
        t.tradeId, t.entryDate, t.stockSymbol, t.strategyName, t.entryPrice,
        t.stopLoss, t.targetPrice, t.quantity, t.exitPrice ?? "", t.status,
        `"${(t.notes ?? "").replace(/"/g, '""')}"`
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const link = document.createElement("a");
    link.setAttribute("href", encodeURI(csvContent));
    link.setAttribute("download", `${currentUser.username}_trade_journal.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}