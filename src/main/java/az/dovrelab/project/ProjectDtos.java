package az.dovrelab.project;

import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class ProjectDtos {

    private ProjectDtos() {}

    /** Layihəni yaratmaq / yeniləmək üçün sorğu. */
    public record ProjectRequest(
            @Size(max = 120) String name,
            @NotNull JsonNode data
    ) {}

    /** Tam layihə cavabı (dövrə + kod). */
    public record ProjectResponse(
            String shareId,
            String name,
            JsonNode data,
            Instant createdAt,
            Instant updatedAt
    ) {}

    /** Siyahı üçün qısa məlumat. */
    public record ProjectSummary(
            String shareId,
            String name,
            int componentCount,
            Instant updatedAt
    ) {}
}
