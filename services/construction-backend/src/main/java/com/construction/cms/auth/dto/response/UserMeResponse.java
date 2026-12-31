package com.construction.cms.auth.dto.response;

import java.util.Set;
import java.util.UUID;

public record UserMeResponse(
        UUID id,
        UUID companyId,
        String email,
        String fullName,
        Set<String> roles,
        Set<String> permissions
) {
}
