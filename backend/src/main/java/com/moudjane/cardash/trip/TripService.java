package com.moudjane.cardash.trip;

import com.moudjane.cardash.trip.dto.TripDetail;
import com.moudjane.cardash.trip.dto.TripRequest;
import com.moudjane.cardash.trip.dto.TripSummary;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class TripService {

    private final TripRepository repository;

    public TripService(TripRepository repository) {
        this.repository = repository;
    }

    @Transactional
    public boolean save(UUID id, TripRequest request) {
        Optional<Trip> existing = repository.findById(id);
        boolean created = existing.isEmpty();

        Trip trip = existing.orElseGet(() -> new Trip(id));
        copy(request, trip);
        repository.save(trip);

        return created;
    }

    private void copy(TripRequest from, Trip to) {
        to.setStartedAt(from.startedAt());
        to.setEndedAt(from.endedAt());
        to.setDistanceKm(from.distanceKm());
        to.setMovingSeconds(from.movingSeconds());
        to.setEvSeconds(from.evSeconds());
        to.setEvKm(from.evKm());
        to.setEngineSeconds(from.engineSeconds());
        to.setMaxSpeed(from.maxSpeed());
        to.setFuelUsedLitres(from.fuelUsedLitres());
        to.setKwhOut(from.kwhOut());
        to.setKwhRegen(from.kwhRegen());
        to.setMaxKw(from.maxKw());
        to.setMaxRegenKw(from.maxRegenKw());
        to.setFuelSource(from.fuelSource());
        to.setFuelStartPct(from.fuelStartPct());
        to.setFuelEndPct(from.fuelEndPct());
        to.setSocStart(from.socStart());
        to.setSocEnd(from.socEnd());
        to.setSocMin(from.socMin());
        to.setSocMax(from.socMax());
        to.setCoolantMax(from.coolantMax());
        to.setHvTempMax(from.hvTempMax());
        to.setAmbient(from.ambient());
        to.setPoints(from.points());
    }

    @Transactional(readOnly = true)
    public List<TripSummary> list() {
        return repository.findAllByOrderByStartedAtDesc().stream()
                .map(TripSummary::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public TripDetail get(UUID id) {
        return repository.findById(id)
                .map(TripDetail::from)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    }

    @Transactional
    public void delete(UUID id) {
        if (!repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
        repository.deleteById(id);
    }
}
