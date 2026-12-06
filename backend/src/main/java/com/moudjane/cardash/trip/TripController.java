package com.moudjane.cardash.trip;

import com.moudjane.cardash.trip.dto.TripRequest;
import com.moudjane.cardash.trip.dto.TripSummary;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/trips")
public class TripController {

    private final TripService service;

    public TripController(TripService service){
        this.service = service;
    }

    @PutMapping("/{id}")
    public ResponseEntity<Void> put(@PathVariable UUID id, @Valid @RequestBody TripRequest request){

        boolean created = service.save(id, request);

        return created ? ResponseEntity.status(HttpStatus.CREATED).build() : ResponseEntity.ok().build();
    }

    @GetMapping
    public List<TripSummary> list() {
        return service.list();
    }
}
