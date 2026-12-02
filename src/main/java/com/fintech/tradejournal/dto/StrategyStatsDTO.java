package com.fintech.tradejournal.dto;

public class StrategyStatsDTO {
    private String strategyName;
    private int totalTrades;
    private int wins;
    private double winRatePct;
    private double netPnL;

    public StrategyStatsDTO(String strategyName, int totalTrades, int wins, double winRatePct, double netPnL) {
        this.strategyName = strategyName;
        this.totalTrades = totalTrades;
        this.wins = wins;
        this.winRatePct = winRatePct;
        this.netPnL = netPnL;
    }

    public String getStrategyName() { return strategyName; }
    public int getTotalTrades() { return totalTrades; }
    public int getWins() { return wins; }
    public double getWinRatePct() { return winRatePct; }
    public double getNetPnL() { return netPnL; }
}