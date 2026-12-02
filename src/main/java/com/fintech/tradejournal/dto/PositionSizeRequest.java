package com.fintech.tradejournal.dto;

public class PositionSizeRequest {
    private double totalCapital;
    private double riskPct;
    private double entryPrice;
    private double stopLoss;
    private double targetPrice;

    public double getTotalCapital() { return totalCapital; }
    public void setTotalCapital(double totalCapital) { this.totalCapital = totalCapital; }

    public double getRiskPct() { return riskPct; }
    public void setRiskPct(double riskPct) { this.riskPct = riskPct; }

    public double getEntryPrice() { return entryPrice; }
    public void setEntryPrice(double entryPrice) { this.entryPrice = entryPrice; }

    public double getStopLoss() { return stopLoss; }
    public void setStopLoss(double stopLoss) { this.stopLoss = stopLoss; }

    public double getTargetPrice() { return targetPrice; }
    public void setTargetPrice(double targetPrice) { this.targetPrice = targetPrice; }
}