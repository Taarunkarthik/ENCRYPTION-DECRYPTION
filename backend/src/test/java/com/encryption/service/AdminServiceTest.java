package com.encryption.service;

import com.encryption.exception.UserNotFoundException;
import com.encryption.util.SupabaseClient;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyMap;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;

@DisplayName("AdminService Tests")
@ExtendWith(MockitoExtension.class)
public class AdminServiceTest {

    private static final String USER_ID = "123e4567-e89b-12d3-a456-426614174000";

    @Mock
    private SupabaseClient supabaseClient;

    @InjectMocks
    private AdminService adminService;

    @Test
    @DisplayName("updateUserRole — updates app_metadata and profiles, returns normalized role")
    void updateUserRole_updatesAuthAndProfiles() throws Exception {
        String result = adminService.updateUserRole(USER_ID, "admin");

        assertEquals("admin", result);
        verify(supabaseClient).updateUserAppMetadata(USER_ID, Map.of("role", "admin"));
        verify(supabaseClient).updateRecords("profiles", "id=eq." + USER_ID, Map.of("role", "admin"));
    }

    @Test
    @DisplayName("updateUserRole — normalizes case and whitespace")
    void updateUserRole_normalizesRole() throws Exception {
        String result = adminService.updateUserRole(USER_ID, "  ADMIN  ");

        assertEquals("admin", result);
        verify(supabaseClient).updateUserAppMetadata(USER_ID, Map.of("role", "admin"));
    }

    @Test
    @DisplayName("updateUserRole — rejects unknown roles without touching Supabase")
    void updateUserRole_invalidRole_throws() {
        assertThrows(IllegalArgumentException.class,
                () -> adminService.updateUserRole(USER_ID, "superadmin"));

        verifyNoInteractions(supabaseClient);
    }

    @Test
    @DisplayName("updateUserRole — rejects null/blank role")
    void updateUserRole_blankRole_throws() {
        assertThrows(IllegalArgumentException.class,
                () -> adminService.updateUserRole(USER_ID, " "));

        verifyNoInteractions(supabaseClient);
    }

    @Test
    @DisplayName("updateUserRole — rejects malformed user IDs without touching Supabase")
    void updateUserRole_invalidUserId_throws() {
        assertThrows(IllegalArgumentException.class,
                () -> adminService.updateUserRole("not-a-uuid", "admin"));

        verifyNoInteractions(supabaseClient);
    }

    @Test
    @DisplayName("updateUserRole — propagates user-not-found without updating profiles")
    void updateUserRole_userNotFound_propagates() throws Exception {
        doThrow(new UserNotFoundException("User not found: " + USER_ID))
                .when(supabaseClient).updateUserAppMetadata(eq(USER_ID), anyMap());

        assertThrows(UserNotFoundException.class,
                () -> adminService.updateUserRole(USER_ID, "user"));

        verify(supabaseClient, never()).updateRecords(eq("profiles"), any(), any());
    }
}
