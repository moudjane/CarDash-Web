package com.moudjane.cardash.trip.dto;

import com.moudjane.cardash.trip.FuelSource;
import com.moudjane.cardash.trip.TripPoint;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.List;

public record TripRequest(
        @NotNull Instant startedAt,
        @NotNull Instant endedAt,
        double distanceKm,
        double movingSeconds,
        double evSeconds,
        double evKm,
        double engineSeconds,
        double maxSpeed,
        double fuelUsedLitres,
        double kwhOut,
        double kwhRegen,
        double maxKw,
        double maxRegenKw,
        @NotNull FuelSource fuelSource,
        Double fuelStartPct,
        Double fuelEndPct,
        Double socStart,
        Double socEnd,
        Double socMin,
        Double socMax,
        Double coolantMax,
        Double hvTempMax,
        Double ambient,
        @NotNull List<TripPoint> points
) {
}
