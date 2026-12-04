# SwingEdge — Portfolio Risk & Trade Journal

SwingEdge is a full-stack swing trading journal, pre-trade position sizing engine, and portfolio risk analytics web application built with **Spring Boot**, **MySQL**, and **Vanilla JavaScript**.

It helps swing traders enforce fixed-percentage risk management before entering trades, track open portfolio heat, log trade setups and notes, close positions with realized P&L tracking, and evaluate which setups actually perform best over time.

---

## Tech Stack

- **Backend:** Java 21, Spring Boot 4.2.0 (`spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa`), Hibernate ORM
- **Database:** MySQL (`mysql-connector-j`, auto-creates `swing_journal_db` on startup)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (served statically from `src/main/resources/static`)
- **Build Tool:** Maven (`mvnw` / `mvnw.cmd` wrapper included)

---

## Features

1. **Trader Authentication & Account Settings**
   - Register a new trader account with starting trading capital (₹) and a default risk-per-trade percentage (e.g., `1.0%`).
   - Sign in with username/password (session persisted in browser `localStorage` under `swingedge_user`).
   - Update total account capital and default risk-per-trade percentage anytime via the **Edit** modal on the dashboard.

2. **Live Portfolio KPI Dashboard**
   - **Net Realized P&L:** Total profit/loss across all `CLOSED` trades.
   - **Win Rate & Record:** Win percentage along with closed trade count (`Wins / Losses`).
   - **Open Portfolio Heat:** Total capital currently deployed in `OPEN` trades and total capital at risk if all open stop losses are hit.
   - **Account Capital:** Current trading capital and active risk-per-trade rule.

3. **Pre-Trade Position Size Calculator**
   - Computes exact share quantity, maximum capital at risk, Risk : Reward ratio, and total capital required before taking a trade.
   - One-click **Copy to Trade Log** populates the trade entry form with the calculated entry, stop loss, target, and quantity.

4. **Swing Trade Logger**
   - Log trades with NSE symbol (auto-uppercased), setup/strategy (`Breakout`, `200 EMA Pullback`, `VCP / Flag`, `Earnings Momentum`), entry price, stop loss, target price, quantity, and trade thesis notes.
   - New trades automatically start with status `OPEN` and today's `entryDate` (if not supplied).

5. **Setup & Strategy Performance Breakdown**
   - Aggregates `CLOSED` trades by `strategyName` to compare total closed trades, winning trades, win rate (%), and net realized P&L per setup.

6. **Swing Trade Ledger & CSV Export**
   - Filter trades by `ALL`, `OPEN`, or `CLOSED`.
   - Close an `OPEN` trade by entering an exit price (records `exitDate` and marks status as `CLOSED`), or permanently delete a trade.
   - Export all logged trades to `<username>_trade_journal.csv`.

---

## How It Works

### Architecture Overview

```
Browser (index.html + style.css + app.js)
   │  fetch() -> http://localhost:8080/api/...
   ▼
Spring Boot REST Controllers (UserController, TradeController)
   │
   ▼
Service Layer (RiskService, TradeService)
   │
   ▼
Spring Data JPA Repositories (UserRepository, TradeRepository)
   │
   ▼
MySQL Database (swing_journal_db: users, trades)
```

### Core Risk & Analytics Formulas

1. **Pre-Trade Position Sizing (`RiskService.calculatePosition`)**
   - `maxRiskAmount = totalCapital * (riskPct / 100.0)`
   - `riskPerShare = |entryPrice - stopLoss|` *(throws `IllegalArgumentException` if `0`)*
   - `rewardPerShare = |targetPrice - entryPrice|`
   - `recommendedQuantity = (int) (maxRiskAmount / riskPerShare)`
   - `riskRewardRatio = round(rewardPerShare / riskPerShare, 2)`
   - `capitalRequired = round(recommendedQuantity * entryPrice, 2)`

2. **Portfolio Analytics (`TradeService.getAnalytics`)**
   - **Closed Trade P&L:** `(exitPrice - entryPrice) * quantity`
   - **Win Rate (%):** `(winningTrades / totalClosedTrades) * 100` (rounded to 2 decimals)
   - **Deployed Capital:** Sum of `entryPrice * quantity` across all `OPEN` trades
   - **Open Risk at Stop Loss:** Sum of `max(0, (entryPrice - stopLoss) * quantity)` across all `OPEN` trades

3. **Strategy Breakdown (`TradeService.getStrategyAnalytics`)**
   - Groups all `CLOSED` trades by `strategyName` and computes `totalTrades`, `wins`, `winRatePct`, and `netPnL` for each strategy.

---

## Project Structure

```text
tradejournal/
├── pom.xml
├── mvnw / mvnw.cmd
└── src/
    ├── main/
    │   ├── java/com/fintech/tradejournal/
    │   │   ├── TradejournalApplication.java
    │   │   ├── controller/
    │   │   │   ├── TradeController.java
    │   │   │   └── UserController.java
    │   │   ├── dto/
    │   │   │   ├── PortfolioStatsDTO.java
    │   │   │   ├── PositionSizeRequest.java
    │   │   │   ├── PositionSizeResponse.java
    │   │   │   └── StrategyStatsDTO.java
    │   │   ├── model/
    │   │   │   ├── Trade.java
    │   │   │   ├── TradeStatus.java
    │   │   │   └── User.java
    │   │   ├── repository/
    │   │   │   ├── TradeRepository.java
    │   │   │   └── UserRepository.java
    │   │   └── service/
    │   │       ├── RiskService.java
    │   │       └── TradeService.java
    │   └── resources/
    │       ├── application.properties
    │       └── static/
    │           ├── app.js
    │           ├── index.html
    │           └── style.css
    └── test/
        └── java/com/fintech/tradejournal/
            └── TradejournalApplicationTests.java
```

---

## Database Schema

Hibernate (`spring.jpa.hibernate.ddl-auto=update`) automatically manages two tables in `swing_journal_db`:

### `users`
| Column | Type | Notes |
| --- | --- | --- |
| `user_id` | `BIGINT` (PK, auto-increment) | Unique user ID |
| `username` | `VARCHAR` (unique, not null) | Trader username |
| `password` | `VARCHAR` (not null) | Account password (defaults to `"1234"` on entity) |
| `total_capital` | `DOUBLE` (not null) | Account capital (₹) |
| `risk_per_trade_pct` | `DOUBLE` (not null) | Default risk % per trade (defaults to `1.0`) |

### `trades`
| Column | Type | Notes |
| --- | --- | --- |
| `trade_id` | `BIGINT` (PK, auto-increment) | Unique trade ID |
| `user_id` | `BIGINT` (not null) | Owner user ID |
| `stock_symbol` | `VARCHAR` (not null) | Equity ticker (e.g., `KPITTECH`) |
| `strategy_name` | `VARCHAR` (not null) | Trade setup/strategy |
| `entry_price` | `DOUBLE` (not null) | Entry price |
| `stop_loss` | `DOUBLE` (not null) | Stop loss price |
| `target_price` | `DOUBLE` (not null) | Target price |
| `exit_price` | `DOUBLE` (nullable) | Exit price when closed |
| `quantity` | `INT` (not null) | Number of shares |
| `status` | `VARCHAR` | `OPEN` or `CLOSED` |
| `entry_date` | `DATE` (not null) | Trade entry date |
| `exit_date` | `DATE` (nullable) | Date trade was closed |
| `notes` | `TEXT` (nullable) | Trade thesis / notes |

---

## REST API Reference

Base URL: `http://localhost:8080/api`

### User Endpoints (`/api/users`)

| Method | Endpoint | Description | Request Body / Params |
| --- | --- | --- | --- |
| `POST` | `/api/users/register` | Register a new trader | JSON `{ "username", "password", "totalCapital", "riskPerTradePct" }` |
| `POST` | `/api/users/login` | Authenticate trader | JSON `{ "username", "password" }` |
| `GET` | `/api/users/{userId}` | Fetch trader profile | Path variable `userId` |
| `PUT` | `/api/users/{userId}/capital` | Update capital & risk rule | Query params `totalCapital` (required), `riskPerTradePct` (optional) |

### Risk & Trade Endpoints (`/api`)

| Method | Endpoint | Description | Request Body / Params |
| --- | --- | --- | --- |
| `POST` | `/api/risk/calculate` | Compute position size & R:R | JSON `{ "totalCapital", "riskPct", "entryPrice", "stopLoss", "targetPrice" }` |
| `POST` | `/api/trades` | Log a new `OPEN` trade | JSON `Trade` object (`userId`, `stockSymbol`, `strategyName`, `entryPrice`, `stopLoss`, `targetPrice`, `quantity`, `notes`) |
| `PUT` | `/api/trades/{tradeId}/close` | Close an open trade | Query param `exitPrice` |
| `DELETE` | `/api/trades/{tradeId}` | Delete a trade permanently | Path variable `tradeId` |
| `GET` | `/api/trades/user/{userId}` | List all trades for a user | Path variable `userId` |
| `GET` | `/api/trades/analytics/{userId}` | Get portfolio KPI metrics | Path variable `userId` |
| `GET` | `/api/trades/strategies/{userId}` | Get performance grouped by strategy | Path variable `userId` |

#### Example: Calculate Position Size
```json
// POST /api/risk/calculate
{
  "totalCapital": 250000,
  "riskPct": 1.0,
  "entryPrice": 500.0,
  "stopLoss": 480.0,
  "targetPrice": 560.0
}
```
Response:
```json
{
  "recommendedQuantity": 125,
  "maxRiskAmount": 2500.0,
  "riskRewardRatio": 3.0,
  "capitalRequired": 62500.0
}
```

---

## Getting Started (Local Setup)

### Prerequisites
- **Java Development Kit (JDK) 21**
- **MySQL Server** running on `localhost:3306`

### 1. Configure Database Connection
Update `src/main/resources/application.properties` with your MySQL credentials if needed:

```properties
spring.application.name=tradejournal

spring.datasource.url=jdbc:mysql://localhost:3306/swing_journal_db?createDatabaseIfNotExist=true
spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

> `createDatabaseIfNotExist=true` automatically creates `swing_journal_db` on the first run.

### 2. Run the Application

**Windows (PowerShell / CMD):**
```powershell
.\mvnw.cmd spring-boot:run
```

**macOS / Linux:**
```bash
./mvnw spring-boot:run
```

### 3. Open the App
Navigate to:
```text
http://localhost:8080
```

Create a trader account on the **Create Account** tab, calculate your first position size, log a trade, and track your portfolio risk from the dashboard.

---

## Deploying to Render (Free Tier)

1. In Render, create a **New PostgreSQL** database (`+ New` -> `PostgreSQL` -> `Free`), and copy its **Internal Database URL**.
2. Create a **New Web Service** connected to this GitHub repository:
   - **Language:** `Docker` (uses the included `Dockerfile`)
   - **Branch:** `main`
   - **Instance Type:** `Free`
3. Under **Environment Variables**, add:
   - `DATABASE_URL` = *(paste the Internal Database URL from step 1)*
4. Click **Deploy Web Service**. Render will build the Spring Boot JAR with Java 21 and serve both the UI and `/api` endpoints from your `*.onrender.com` URL.
