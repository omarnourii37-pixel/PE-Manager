package com.khidmati.api.controller;

import com.khidmati.api.service.StatsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/stats")
@CrossOrigin(origins = "*")
public class StatsController {

    @Autowired
    private StatsService statsService;

    @GetMapping
    public Map<String, Object> getGlobalStats() {
        return statsService.getGlobalStats();
    }
}
