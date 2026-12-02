package com.fintech.tradejournal.dto;

public class PositionSizeResponse {
    private int recommendedQuantity;
    private double maxRiskAmount;
    private double riskRewardRatio;
    private double capitalRequired;

    public PositionSizeResponse(int recommendedQuantity, double maxRiskAmount, double riskRewardRatio, double capitalRequired) {
        this.recommendedQuantity = recommendedQuantity;
        this.maxRiskAmount = maxRiskAmount;
        this.riskRewardRatio = riskRewardRatio;
        this.capitalRequired = capitalRequired;
    }

    public int getRecommendedQuantity() { return recommendedQuantity; }
    public void setRecommendedQuantity(int recommendedQuantity) { this.recommendedQuantity = recommendedQuantity; }

    public double getMaxRiskAmount() { return maxRiskAmount; }
    public void setMaxRiskAmount(double maxRiskAmount) { this.maxRiskAmount = maxRiskAmount; }

    public double getRiskRewardRatio() { return riskRewardRatio; }
    public void setRiskRewardRatio(double riskRewardRatio) { this.riskRewardRatio = riskRewardRatio; }

    public double getCapitalRequired() { return capitalRequired; }
    public void setCapitalRequired(double capitalRequired) { this.capitalRequired = capitalRequired; }
}