package com.companies.rating.controller;

import com.companies.rating.dto.CompanyDto;
import com.companies.rating.dto.CompanyResponse;
import com.companies.rating.dto.CreateCompanyRequest;
import com.companies.rating.dto.RatingDto;
import com.companies.rating.service.CompanyService;
import io.swagger.v3.oas.annotations.Operation;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final CompanyService companyService;

    public AdminController(CompanyService companyService) {
        this.companyService = companyService;
    }

    @Operation(summary = "Crear empresa", description = "Crea una nueva empresa con nombre y descripción")
    @PostMapping("/companies")
    public ResponseEntity<?> createCompany(@RequestBody CreateCompanyRequest req) {
        try {
            CompanyDto dto = companyService.createCompany(req);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @GetMapping("/companies")
    public List<CompanyResponse> listCompanies() {
        return companyService.listCompanies();
    }

    @GetMapping("/companies/{id}/ratings")
    public ResponseEntity<List<RatingDto>> listRatings(@PathVariable Long id) {
        return ResponseEntity.ok(companyService.listRatings(id));
    }

    @DeleteMapping("/ratings/{id}")
    public ResponseEntity<?> deleteRating(@PathVariable Long id) {
        // simple moderation: delete rating by id
        try {
            companyService.deleteRating(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/company/{id}")
    public ResponseEntity<?> deleteCompany(@PathVariable Long id) {
        try {
            companyService.deleteCompany(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }


}

