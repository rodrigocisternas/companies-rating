package com.companies.rating.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.media.Content;

import com.companies.rating.dto.*;
import com.companies.rating.service.CompanyService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@Tag(name = "Companies", description = "Operaciones para gestionar empresas y sus valoraciones")
public class CompanyController {

    private final CompanyService companyService;

    public CompanyController(CompanyService companyService) {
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

    // Paginated, searchable, sortable list of companies
    @Operation(summary = "Listar empresas", description = "Lista paginada y filtrable de empresas")
    @GetMapping("/companies")
    public Page<CompanyResponse> listCompanies(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size,
            @RequestParam(defaultValue = "") String search,
            @RequestParam(defaultValue = "name,asc") String sort // e.g. "votes,desc" or "average,desc"
    ) {
        String[] sortParts = sort.split(",");
        String sortField = sortParts[0];
        Sort.Direction dir = sortParts.length > 1 && sortParts[1].equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;

        // support friendly aliases from frontend
        if ("votes".equalsIgnoreCase(sortField)) sortField = "ratingCount";
        if ("average".equalsIgnoreCase(sortField)) sortField = "averageRating";

        return companyService.listCompaniesPaginated(page, size, search, sortField, dir);
    }

    @Operation(summary = "Obtener empresa", description = "Devuelve los detalles de una empresa por id")
    @GetMapping("/companies/{id}")
    public ResponseEntity<?> getCompany(@PathVariable Long id) {
        CompanyResponse c = companyService.getCompany(id);
        if (c == null) return ResponseEntity.notFound().build();
        return ResponseEntity.ok(c);
    }

    @Operation(summary = "Agregar rating", description = "Agrega una valoración a una empresa")
    @PostMapping("/companies/{id}/ratings")
    public ResponseEntity<?> addRating(@PathVariable("id") Long id, @RequestBody CreateRatingRequest req) {
        try {
            RatingDto dto = companyService.addRating(id, req);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    @Operation(summary = "Listar ratings", description = "Lista las valoraciones de una empresa")
    @GetMapping("/companies/{id}/ratings")
    public ResponseEntity<List<RatingDto>> listRatings(@PathVariable Long id) {
        return ResponseEntity.ok(companyService.listRatings(id));
    }

    // Top companies for dashboard
    @Operation(summary = "Top companies", description = "Devuelve las compañías con más votos")
    @GetMapping("/companies/top")
    public List<CompanyResponse> getTopCompanies(@RequestParam(defaultValue = "5") int limit) {
        return companyService.topCompanies(limit);
    }

    // Recent ratings for dashboard
    @Operation(summary = "Recent ratings", description = "Devuelve las valoraciones recientes")
    @GetMapping("/ratings/recent")
    public List<RatingDto> getRecentRatings(@RequestParam(defaultValue = "10") int limit) {
        return companyService.recentRatings(limit);
    }
}
