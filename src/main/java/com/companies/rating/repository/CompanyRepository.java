package com.companies.rating.repository;

import com.companies.rating.model.Company;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    boolean existsByName(String name);

    // allow searching with pagination
    Page<Company> findByNameContainingIgnoreCase(String name, Pageable pageable);
}
