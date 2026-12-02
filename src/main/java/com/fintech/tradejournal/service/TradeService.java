package com.fintech.tradejournal.service;

import com.fintech.tradejournal.dto.PortfolioStatsDTO;
import com.fintech.tradejournal.dto.StrategyStatsDTO;
import com.fintech.tradejournal.model.Trade;
import com.fintech.tradejournal.model.TradeStatus;
import com.fintech.tradejournal.repository.TradeRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
public class TradeService {

    private final TradeRepository tradeRepository;

    public TradeService(TradeRepository tradeRepository) {
        this.tradeRepository = tradeRepository;
    }

    public Trade logTrade(Trade trade) {
        trade.setStatus(TradeStatus.OPEN);
        if (trade.getEntryDate() == null) {
            trade.setEntryDate(LocalDate.now());
        }
        return tradeRepository.save(trade);
    }

    public Trade closeTrade(Long tradeId, double exitPrice) {
        Trade trade = tradeRepository.findById(tradeId)
                .orElseThrow(() -> new RuntimeException("Trade not found with ID: " + tradeId));

        trade.setExitPrice(exitPrice);
        trade.setExitDate(LocalDate.now());
        trade.setStatus(TradeStatus.CLOSED);
        return tradeRepository.save(trade);
    }

    public void deleteTrade(Long tradeId) {
        tradeRepository.deleteById(tradeId);
    }

    public List<Trade> getUserTrades(Long userId) {
        return tradeRepository.findByUserId(userId);
    }

    public PortfolioStatsDTO getAnalytics(Long userId) {
        List<Trade> closedTrades = tradeRepository.findByUserIdAndStatus(userId, TradeStatus.CLOSED);
        List<Trade> openTrades = tradeRepository.findByUserIdAndStatus(userId, TradeStatus.OPEN);

        int total = closedTrades.size();
        int wins = 0;
        int losses = 0;
        double netPnL = 0.0;

        for (Trade t : closedTrades) {
            double pnl = (t.getExitPrice() - t.getEntryPrice()) * t.getQuantity();
            netPnL += pnl;
            if (pnl > 0) wins++;
            else if (pnl < 0) losses++;
        }

        double deployedCapital = 0.0;
        double openRisk = 0.0;
        for (Trade t : openTrades) {
            deployedCapital += t.getEntryPrice() * t.getQuantity();
            openRisk += Math.max(0, (t.getEntryPrice() - t.getStopLoss()) * t.getQuantity());
        }

        double winRate = (total > 0) ? Math.round(((double) wins / total) * 10000.0) / 100.0 : 0.0;
        netPnL = Math.round(netPnL * 100.0) / 100.0;
        deployedCapital = Math.round(deployedCapital * 100.0) / 100.0;
        openRisk = Math.round(openRisk * 100.0) / 100.0;

        return new PortfolioStatsDTO(total, wins, losses, winRate, netPnL, openTrades.size(), deployedCapital, openRisk);
    }

    public List<StrategyStatsDTO> getStrategyAnalytics(Long userId) {
        List<Trade> closedTrades = tradeRepository.findByUserIdAndStatus(userId, TradeStatus.CLOSED);
        Map<String, List<Trade>> grouped = new LinkedHashMap<>();

        for (Trade t : closedTrades) {
            grouped.computeIfAbsent(t.getStrategyName(), k -> new ArrayList<>()).add(t);
        }

        List<StrategyStatsDTO> result = new ArrayList<>();
        for (Map.Entry<String, List<Trade>> entry : grouped.entrySet()) {
            List<Trade> list = entry.getValue();
            int total = list.size();
            int wins = 0;
            double pnl = 0.0;
            for (Trade t : list) {
                double tradePnL = (t.getExitPrice() - t.getEntryPrice()) * t.getQuantity();
                pnl += tradePnL;
                if (tradePnL > 0) wins++;
            }
            double winRate = Math.round(((double) wins / total) * 10000.0) / 100.0;
            pnl = Math.round(pnl * 100.0) / 100.0;
            result.add(new StrategyStatsDTO(entry.getKey(), total, wins, winRate, pnl));
        }
        return result;
    }
}