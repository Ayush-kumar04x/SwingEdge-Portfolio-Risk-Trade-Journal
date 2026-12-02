package com.fintech.tradejournal.service;

import com.fintech.tradejournal.dto.PositionSizeRequest;
import com.fintech.tradejournal.dto.PositionSizeResponse;
import org.springframework.stereotype.Service;

@Service
public class RiskService {

    public PositionSizeResponse calculatePosition(PositionSizeRequest req) {
        double maxRiskAmount = req.getTotalCapital() * (req.getRiskPct() / 100.0);
        double riskPerShare = Math.abs(req.getEntryPrice() - req.getStopLoss());
        double rewardPerShare = Math.abs(req.getTargetPrice() - req.getEntryPrice());

        if (riskPerShare == 0) {
            throw new IllegalArgumentException("Entry price and Stop Loss cannot be equal.");
        }

        int recommendedQuantity = (int) (maxRiskAmount / riskPerShare);
        double riskRewardRatio = Math.round((rewardPerShare / riskPerShare) * 100.0) / 100.0;
        double capitalRequired = Math.round((recommendedQuantity * req.getEntryPrice()) * 100.0) / 100.0;

        return new PositionSizeResponse(recommendedQuantity, maxRiskAmount, riskRewardRatio, capitalRequired);
    }
}