package com.fintech.tradejournal.model;

import jakarta.persistence.*;

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false)
    private String password = "1234";

    @Column(nullable = false)
    private Double totalCapital;

    @Column(nullable = false)
    private Double riskPerTradePct = 1.0;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public Double getTotalCapital() { return totalCapital; }
    public void setTotalCapital(Double totalCapital) { this.totalCapital = totalCapital; }

    public Double getRiskPerTradePct() { return riskPerTradePct; }
    public void setRiskPerTradePct(Double riskPerTradePct) { this.riskPerTradePct = riskPerTradePct; }
}