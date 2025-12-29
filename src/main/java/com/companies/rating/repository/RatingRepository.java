package com.companies.rating.repository;

import com.companies.rating.model.Rating;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RatingRepository extends JpaRepository<Rating, Long> {
    List<Rating> findByCompanyId(Long companyId);

    long countByCompanyId(Long companyId);

    @Query("select avg(r.score) from Rating r where r.company.id = :companyId")
    Double avgScoreByCompanyId(@Param("companyId") Long companyId);

    boolean existsByCompanyIdAndVoterEmailHash(Long companyId, String voterEmailHash);

    // recent ratings for dashboard
    List<Rating> findTop10ByOrderByCreatedAtDesc();
}
