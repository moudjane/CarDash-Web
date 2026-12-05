package com.moudjane.cardash.trip;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "trips")
public class Trip {

    @Id
    private UUID id;

    @Column(nullable = false)
    private Instant startedAt;

    @Column(nullable = false)
    private Instant endedAt;

    // Always present
    private double distanceKm;
    private double movingSeconds;
    private double evSeconds;
    private double evKm;
    private double engineSeconds;
    private double maxSpeed;
    private double fuelUsedLitres;
    private double kwhOut;
    private double kwhRegen;
    private double maxKw;
    private double maxRegenKw;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FuelSource fuelSource;

    // Optional: null when not measured
    private Double fuelStartPct;
    private Double fuelEndPct;
    private Double socStart;
    private Double socEnd;
    private Double socMin;
    private Double socMax;
    private Double coolantMax;
    private Double hvTempMax;
    private Double ambient;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(nullable = false)
    private List<TripPoint> points;

    protected Trip() {
    }

    public Trip(UUID id) {
        this.id = id;
    }

    // Getters and setters
    public UUID getId() {
        return id;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(Instant startedAt) {
        this.startedAt = startedAt;
    }

    public Instant getEndedAt() {
        return endedAt;
    }

    public void setEndedAt(Instant endedAt) {
        this.endedAt = endedAt;
    }

    public double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public double getMovingSeconds() {
        return movingSeconds;
    }

    public void setMovingSeconds(double movingSeconds) {
        this.movingSeconds = movingSeconds;
    }

    public double getEvSeconds() {
        return evSeconds;
    }

    public void setEvSeconds(double evSeconds) {
        this.evSeconds = evSeconds;
    }

    public double getEvKm() {
        return evKm;
    }

    public void setEvKm(double evKm) {
        this.evKm = evKm;
    }

    public double getEngineSeconds() {
        return engineSeconds;
    }

    public void setEngineSeconds(double engineSeconds) {
        this.engineSeconds = engineSeconds;
    }

    public double getMaxSpeed() {
        return maxSpeed;
    }

    public void setMaxSpeed(double maxSpeed) {
        this.maxSpeed = maxSpeed;
    }

    public double getFuelUsedLitres() {
        return fuelUsedLitres;
    }

    public void setFuelUsedLitres(double fuelUsedLitres) {
        this.fuelUsedLitres = fuelUsedLitres;
    }

    public double getKwhOut() {
        return kwhOut;
    }

    public void setKwhOut(double kwhOut) {
        this.kwhOut = kwhOut;
    }

    public double getKwhRegen() {
        return kwhRegen;
    }

    public void setKwhRegen(double kwhRegen) {
        this.kwhRegen = kwhRegen;
    }

    public double getMaxKw() {
        return maxKw;
    }

    public void setMaxKw(double maxKw) {
        this.maxKw = maxKw;
    }

    public double getMaxRegenKw() {
        return maxRegenKw;
    }

    public void setMaxRegenKw(double maxRegenKw) {
        this.maxRegenKw = maxRegenKw;
    }

    public FuelSource getFuelSource() {
        return fuelSource;
    }

    public void setFuelSource(FuelSource fuelSource) {
        this.fuelSource = fuelSource;
    }

    public Double getFuelStartPct() {
        return fuelStartPct;
    }

    public void setFuelStartPct(Double fuelStartPct) {
        this.fuelStartPct = fuelStartPct;
    }

    public Double getFuelEndPct() {
        return fuelEndPct;
    }

    public void setFuelEndPct(Double fuelEndPct) {
        this.fuelEndPct = fuelEndPct;
    }

    public Double getSocStart() {
        return socStart;
    }

    public void setSocStart(Double socStart) {
        this.socStart = socStart;
    }

    public Double getSocEnd() {
        return socEnd;
    }

    public void setSocEnd(Double socEnd) {
        this.socEnd = socEnd;
    }

    public Double getSocMin() {
        return socMin;
    }

    public void setSocMin(Double socMin) {
        this.socMin = socMin;
    }

    public Double getSocMax() {
        return socMax;
    }

    public void setSocMax(Double socMax) {
        this.socMax = socMax;
    }

    public Double getCoolantMax() {
        return coolantMax;
    }

    public void setCoolantMax(Double coolantMax) {
        this.coolantMax = coolantMax;
    }

    public Double getHvTempMax() {
        return hvTempMax;
    }

    public void setHvTempMax(Double hvTempMax) {
        this.hvTempMax = hvTempMax;
    }

    public Double getAmbient() {
        return ambient;
    }

    public void setAmbient(Double ambient) {
        this.ambient = ambient;
    }

    public List<TripPoint> getPoints() {
        return points;
    }

    public void setPoints(List<TripPoint> points) {
        this.points = points;
    }
}
