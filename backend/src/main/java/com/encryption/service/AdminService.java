package com.encryption.service;

import com.encryption.util.SupabaseClient;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@Service
public class AdminService {

    private static final String PROFILES_TABLE = "profiles";
    private static final Set<String> ALLOWED_ROLES = Set.of("admin", "user");

    private final SupabaseClient supabaseClient;

    public AdminService(SupabaseClient supabaseClient) {
        this.supabaseClient = supabaseClient;
    }

    /**
     * Updates a user's role.
     * <p>
     * {@code app_metadata.role} in Supabase Auth is the authoritative source read by
     * {@code JwtFilter}, so it is updated through the auth admin API first.
     * {@code profiles.role} is updated afterwards so the UI stays consistent.
     *
     * @return the normalized role that was applied
     * @throws IllegalArgumentException if the user ID or role is invalid
     * @throws com.encryption.exception.UserNotFoundException if the user does not exist in Supabase Auth
     */
    public String updateUserRole(String userId, String role) throws Exception {
        if (userId == null || userId.isBlank()) {
            throw new IllegalArgumentException("User ID is required");
        }
        try {
            UUID.fromString(userId);
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid user ID format");
        }

        String normalizedRole = role == null ? "" : role.trim().toLowerCase(Locale.ROOT);
        if (!ALLOWED_ROLES.contains(normalizedRole)) {
            throw new IllegalArgumentException("Invalid role. Allowed values: admin, user");
        }

        // Authoritative for access control (JwtFilter reads app_metadata.role).
        supabaseClient.updateUserAppMetadata(userId, Map.of("role", normalizedRole));

        // Mirrored for display in the admin UI.
        supabaseClient.updateRecords(PROFILES_TABLE, "id=eq." + userId, Map.of("role", normalizedRole));

        return normalizedRole;
    }
}
