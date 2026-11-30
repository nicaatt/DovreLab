package az.dovrelab.project;

import az.dovrelab.project.ProjectDtos.ProjectRequest;
import az.dovrelab.project.ProjectDtos.ProjectResponse;
import az.dovrelab.project.ProjectDtos.ProjectSummary;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.SecureRandom;
import java.util.List;

@Service
public class ProjectService {

    private static final int MAX_DATA_LENGTH = 2_000_000;
    private static final String ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final ProjectRepository repository;
    private final ObjectMapper mapper;

    public ProjectService(ProjectRepository repository, ObjectMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ProjectSummary> list() {
        return repository.findTop50ByOrderByUpdatedAtDesc().stream()
                .map(p -> new ProjectSummary(p.getShareId(), p.getName(), p.getComponentCount(), p.getUpdatedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse get(String shareId) {
        return toResponse(find(shareId));
    }

    @Transactional
    public ProjectResponse create(ProjectRequest request) {
        Project project = new Project();
        project.setShareId(newShareId());
        apply(project, request);
        return toResponse(repository.save(project));
    }

    @Transactional
    public ProjectResponse update(String shareId, ProjectRequest request) {
        Project project = find(shareId);
        apply(project, request);
        return toResponse(repository.save(project));
    }

    @Transactional
    public void delete(String shareId) {
        repository.delete(find(shareId));
    }

    private void apply(Project project, ProjectRequest request) {
        String json = request.data().toString();
        if (json.length() > MAX_DATA_LENGTH) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE, "Layihə çox böyükdür");
        }
        String name = request.name() == null || request.name().isBlank() ? "Adsız layihə" : request.name().trim();
        JsonNode components = request.data().path("components");
        project.setName(name);
        project.setData(json);
        project.setComponentCount(components.isArray() ? components.size() : 0);
    }

    private Project find(String shareId) {
        return repository.findByShareId(shareId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Layihə tapılmadı"));
    }

    private ProjectResponse toResponse(Project p) {
        try {
            return new ProjectResponse(p.getShareId(), p.getName(), mapper.readTree(p.getData()),
                    p.getCreatedAt(), p.getUpdatedAt());
        } catch (JsonProcessingException e) {
            throw new ResponseStatusException(HttpStatus.INTERNAL_SERVER_ERROR, "Layihə məlumatı pozulub");
        }
    }

    private String newShareId() {
        String id;
        do {
            StringBuilder sb = new StringBuilder(8);
            for (int i = 0; i < 8; i++) {
                sb.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
            }
            id = sb.toString();
        } while (repository.existsByShareId(id));
        return id;
    }
}
