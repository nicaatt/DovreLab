package az.dovrelab.project;

import az.dovrelab.project.ProjectDtos.ProjectRequest;
import az.dovrelab.project.ProjectDtos.ProjectResponse;
import az.dovrelab.project.ProjectDtos.ProjectSummary;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService service;

    public ProjectController(ProjectService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProjectSummary> list() {
        return service.list();
    }

    @GetMapping("/{shareId}")
    public ProjectResponse get(@PathVariable String shareId) {
        return service.get(shareId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProjectResponse create(@Valid @RequestBody ProjectRequest request) {
        return service.create(request);
    }

    @PutMapping("/{shareId}")
    public ProjectResponse update(@PathVariable String shareId, @Valid @RequestBody ProjectRequest request) {
        return service.update(shareId, request);
    }

    @DeleteMapping("/{shareId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String shareId) {
        service.delete(shareId);
    }
}
