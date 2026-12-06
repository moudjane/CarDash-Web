package com.moudjane.cardash.trip.dto;

import com.moudjane.cardash.trip.FuelSource;
import com.moudjane.cardash.trip.Trip;
import com.moudjane.cardash.trip.TripPoint;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public record TripDetail(UUID id,
                         Instant startedAt,
                         Instant endedAt,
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
                         FuelSource fuelSource,
                         Double fuelStartPct,
                         Double fuelEndPct,
                         Double socStart,
                         Double socEnd,
                         Double socMin,
                         Double socMax,
                         Double coolantMax,
                         Double hvTempMax,
                         Double ambient,
                         List<TripPoint> points
) {
    public static TripDetail from(Trip trip) {
        return new TripDetail(
                trip.getId(),
                trip.getStartedAt(),
                trip.getEndedAt(),
                trip.getDistanceKm(),
                trip.getMovingSeconds(),
                trip.getEvSeconds(),
                trip.getEvKm(),
                trip.getEngineSeconds(),
                trip.getMaxSpeed(),
                trip.getFuelUsedLitres(),
                trip.getKwhOut(),
                trip.getKwhRegen(),
                trip.getMaxKw(),
                trip.getMaxRegenKw(),
                trip.getFuelSource(),
                trip.getFuelStartPct(),
                trip.getFuelEndPct(),
                trip.getSocStart(),
                trip.getSocEnd(),
                trip.getSocMin(),
                trip.getSocMax(),
                trip.getCoolantMax(),
                trip.getHvTempMax(),
                trip.getAmbient(),
                trip.getPoints()
        );
    }
}
