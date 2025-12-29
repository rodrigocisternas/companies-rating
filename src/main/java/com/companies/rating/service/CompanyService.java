package com.companies.rating.service;

import com.companies.rating.dto.*;
import com.companies.rating.model.Company;
import com.companies.rating.model.Rating;
import com.companies.rating.repository.CompanyRepository;
import com.companies.rating.repository.RatingRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.Formatter;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class CompanyService {

    private final CompanyRepository companyRepository;
    private final RatingRepository ratingRepository;

    private static final Pattern EMAIL_RE = Pattern.compile("^\\S+@\\S+\\.\\S+$");

    private final String hmacSecret;

    public CompanyService(CompanyRepository companyRepository, RatingRepository ratingRepository, @Value("${app.hmac.secret}") String hmacSecret) {
        this.companyRepository = companyRepository;
        this.ratingRepository = ratingRepository;
        this.hmacSecret = hmacSecret != null ? hmacSecret : "";
    }

    @Transactional
    public CompanyDto createCompany(CreateCompanyRequest req) {
        if (req.getName() == null || req.getName().isBlank()) {
            throw new IllegalArgumentException("Company name is required");
        }
        if (companyRepository.existsByName(req.getName())) {
            throw new IllegalArgumentException("Company with the same name already exists");
        }
        Company company = new Company();
        company.setName(req.getName());
        company.setDescription(req.getDescription());
        Company saved = companyRepository.save(company);
        return new CompanyDto(saved.getId(), saved.getName(), saved.getDescription());
    }

    @Transactional
    public CompanyResponse toCompanyResponse(Company company) {
        Double avg = ratingRepository.avgScoreByCompanyId(company.getId());
        if (avg == null) avg = 0.0;
        long count = ratingRepository.countByCompanyId(company.getId());
        return new CompanyResponse(company.getId(), company.getName(), company.getDescription(), avg, count);
    }

    public List<CompanyResponse> listCompanies() {
        return companyRepository.findAll().stream().map(this::toCompanyResponse).collect(Collectors.toList());
    }

    public CompanyResponse getCompany(Long id) {
        Optional<Company> company = companyRepository.findById(id);
        return company.map(this::toCompanyResponse).orElse(null);
    }

    @Transactional
    public RatingDto addRating(Long companyId, CreateRatingRequest req) {
        if (req.getScore() < 1 || req.getScore() > 5) {
            throw new IllegalArgumentException("Score must be between 1 and 5");
        }
        if (req.getEmail() == null || req.getEmail().isBlank() || !EMAIL_RE.matcher(req.getEmail()).matches()) {
            throw new IllegalArgumentException("A valid email is required to submit a rating");
        }
        String hash = hmacSha256(req.getEmail().toLowerCase().trim());
        // enforce one-vote-per-email per company
        if (ratingRepository.existsByCompanyIdAndVoterEmailHash(companyId, hash)) {
            throw new IllegalArgumentException("You have already submitted a rating for this company");
        }
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new IllegalArgumentException("Company not found"));
        Rating r = new Rating();
        r.setCompany(company);
        r.setScore(req.getScore());
        r.setCurrentEmployee(req.isCurrentEmployee());
        r.setComment(req.getComment());
        r.setVoterEmailHash(hash);
        Rating saved = ratingRepository.save(r);
        return new RatingDto(saved.getId(), saved.getScore(), saved.isCurrentEmployee(), saved.getComment(), saved.getCreatedAt());
    }

    public List<RatingDto> listRatings(Long companyId) {

        List<Rating> a = ratingRepository.findByCompanyId(companyId);
        a.forEach( g ->{
            System.out.println("fecha de creacion:::::::" + g.getCreatedAt());
            System.out.println("---");
        });

        return ratingRepository.findByCompanyId(companyId).stream()
                .map(r -> new RatingDto(r.getId(), r.getScore(), r.isCurrentEmployee(), r.getComment(), r.getCreatedAt()))
                .collect(Collectors.toList());

    }

    public void deleteRating(Long id) {
        if (!ratingRepository.existsById(id)) {
            throw new IllegalArgumentException("Rating not found");
        }
        ratingRepository.deleteById(id);
    }

    public void deleteCompany(Long id) {
        if (!companyRepository.existsById(id)) {
            throw new IllegalArgumentException("Company not found");
        }
        ratingRepository.deleteById(id);
    }

    /**
     * New: paginated listing of CompanyResponse with optional search and sorting.
     * Supports sorting by derived fields: "ratingCount" and "averageRating" (sorted in-memory).
     */
    public Page<CompanyResponse> listCompaniesPaginated(int page, int size, String search, String sortField, Sort.Direction direction) {
        // If sorting by derived fields (ratingCount, averageRating) we cannot ask JPA to sort
        // by those properties (they don't exist on Company entity). Use unsorted page request
        // and perform sorting in-memory after mapping.
        Pageable pageable;
        if ("ratingCount".equalsIgnoreCase(sortField) || "averageRating".equalsIgnoreCase(sortField) || sortField == null || sortField.isBlank()) {
            pageable = PageRequest.of(page, size);
        } else {
            pageable = PageRequest.of(page, size, Sort.by(direction, sortField));
        }

        Page<Company> companyPage;
        if (search != null && !search.isBlank()) {
            companyPage = companyRepository.findByNameContainingIgnoreCase(search, pageable);
        } else {
            companyPage = companyRepository.findAll(pageable);
        }

        List<CompanyResponse> mapped = companyPage.getContent().stream().map(this::toCompanyResponse).collect(Collectors.toList());

        // if sort field is derived, sort in memory
        if ("ratingCount".equalsIgnoreCase(sortField)) {
            mapped.sort(Comparator.comparingLong(CompanyResponse::getRatingCount));
            if (direction == Sort.Direction.DESC) Collections.reverse(mapped);
        } else if ("averageRating".equalsIgnoreCase(sortField)) {
            mapped.sort(Comparator.comparingDouble(c -> c.getAverageRating() != null ? c.getAverageRating() : 0.0));
            if (direction == Sort.Direction.DESC) Collections.reverse(mapped);
        }

        return new PageImpl<>(mapped, pageable, companyPage.getTotalElements());
    }

    /**
     * New: top companies by rating count (or average) limit.
     */
    public List<CompanyResponse> topCompanies(int limit) {
        return companyRepository.findAll().stream()
                .map(this::toCompanyResponse)
                .sorted(Comparator.comparingLong(CompanyResponse::getRatingCount).reversed())
                .limit(limit)
                .collect(Collectors.toList());
    }

    /**
     * New: recent ratings for dashboard
     */
    public List<RatingDto> recentRatings(int limit) {
        return ratingRepository.findTop10ByOrderByCreatedAtDesc().stream()
                .limit(limit)
                .map(r -> new RatingDto(r.getId(), r.getScore(), r.isCurrentEmployee(), r.getComment(), r.getCreatedAt()))
                .collect(Collectors.toList());
    }

    private String hmacSha256(String value) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(hmacSecret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKey);
            byte[] hashBytes = mac.doFinal(value.getBytes(StandardCharsets.UTF_8));
            return bytesToHex(hashBytes);
        } catch (Exception e) {
            throw new RuntimeException("Failed to compute HMAC", e);
        }
    }

    private static String bytesToHex(final byte[] bytes) {
        try (Formatter formatter = new Formatter()) {
            for (final byte b : bytes) {
                formatter.format("%02x", b);
            }
            return formatter.toString();
        }
    }
}
