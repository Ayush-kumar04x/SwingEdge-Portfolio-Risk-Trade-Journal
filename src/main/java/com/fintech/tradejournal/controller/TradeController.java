package com.fintech.tradejournal.controller;

import com.fintech.tradejournal.dto.PortfolioStatsDTO;
import com.fintech.tradejournal.dto.PositionSizeRequest;
import com.fintech.tradejournal.dto.PositionSizeResponse;
import com.fintech.tradejournal.dto.StrategyStatsDTO;
import com.fintech.tradejournal.model.Trade;
import com.fintech.tradejournal.service.RiskService;
import com.fintech.tradejournal.service.TradeService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TradeController {

    private final TradeService tradeService;
    private final RiskService riskService;

    public TradeController(TradeService tradeService, RiskService riskService) {
        this.tradeService = tradeService;
        this.riskService = riskService;
    }

    @PostMapping("/risk/calculate")
    public PositionSizeResponse calculatePosition(@RequestBody PositionSizeRequest request) {
        return riskService.calculatePosition(request);
    }

    @PostMapping("/trades")
    public Trade logNewTrade(@RequestBody Trade trade) {
        return tradeService.logTrade(trade);
    }

    @PutMapping("/trades/{tradeId}/close")
    public Trade closeTrade(@PathVariable Long tradeId, @RequestParam double exitPrice) {
        return tradeService.closeTrade(tradeId, exitPrice);
    }

    @DeleteMapping("/trades/{tradeId}")
    public void deleteTrade(@PathVariable Long tradeId) {
        tradeService.deleteTrade(tradeId);
    }

    @GetMapping("/trades/user/{userId}")
    public List<Trade> getTradesByUser(@PathVariable Long userId) {
        return tradeService.getUserTrades(userId);
    }

    @GetMapping("/trades/analytics/{userId}")
    public PortfolioStatsDTO getPortfolioAnalytics(@PathVariable Long userId) {
        return tradeService.getAnalytics(userId);
    }

    @GetMapping("/trades/strategies/{userId}")
    public List<StrategyStatsDTO> getStrategyAnalytics(@PathVariable Long userId) {
        return tradeService.getStrategyAnalytics(userId);
    }
}