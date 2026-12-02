package com.fintech.tradejournal.repository;

import com.fintech.tradejournal.model.Trade;
import com.fintech.tradejournal.model.TradeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TradeRepository extends JpaRepository<Trade, Long> {
    List<Trade> findByUserId(Long userId);
    List<Trade> findByUserIdAndStatus(Long userId, TradeStatus status);
}