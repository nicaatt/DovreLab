package az.dovrelab.project;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    Optional<Project> findByShareId(String shareId);

    boolean existsByShareId(String shareId);

    List<Project> findTop50ByOrderByUpdatedAtDesc();
}
