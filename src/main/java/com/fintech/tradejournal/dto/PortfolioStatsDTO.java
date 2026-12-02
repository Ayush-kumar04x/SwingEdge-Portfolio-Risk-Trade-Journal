package com.fintech.tradejournal.dto;

public class PortfolioStatsDTO {
    private int totalClosedTrades;
    private int winningTrades;
    private int losingTrades;
    private double winRatePct;
    private double totalNetPnL;
    private int openPositionsCount;
    private double deployedCapital;
    private double openRiskAtStake;

    public PortfolioStatsDTO(int totalClosedTrades, int winningTrades, int losingTrades, double winRatePct,
                             double totalNetPnL, int openPositionsCount, double deployedCapital, double openRiskAtStake) {
        this.totalClosedTrades = totalClosedTrades;
        this.winningTrades = winningTrades;
        this.losingTrades = losingTrades;
        this.winRatePct = winRatePct;
        this.totalNetPnL = totalNetPnL;
        this.openPositionsCount = openPositionsCount;
        this.deployedCapital = deployedCapital;
        this.openRiskAtStake = openRiskAtStake;
    }

    public int getTotalClosedTrades() { return totalClosedTrades; }
    public int getWinningTrades() { return winningTrades; }
    public int getLosingTrades() { return losingTrades; }
    public double getWinRatePct() { return winRatePct; }
    public double getTotalNetPnL() { return totalNetPnL; }
    public int getOpenPositionsCount() { return openPositionsCount; }
    public double getDeployedCapital() { return deployedCapital; }
    public double getOpenRiskAtStake() { return openRiskAtStake; }
}