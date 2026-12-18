package com.encryption.controller;

import com.encryption.dto.SupportFeedbackDTO;
import com.encryption.exception.UserNotFoundException;
import com.encryption.service.AdminService;
import com.encryption.service.SupportFeedbackService;
import com.encryption.util.SupabaseClient;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.reset;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class AdminControllerTest {

    private static final String USER_ID = "123e4567-e89b-12d3-a456-426614174000";

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private SupabaseClient supabaseClient;

    @MockBean
    private SupportFeedbackService supportFeedbackService;

    @MockBean
    private AdminService adminService;

    @BeforeEach
    void setUp() {
        reset(supportFeedbackService, supabaseClient, adminService);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void getSupportFeedback_Success() throws Exception {
        SupportFeedbackDTO entry = new SupportFeedbackDTO(
            "fb-1",
            "user-1",
            "user@example.com",
            "Help",
            "Please check my issue",
            "OPEN",
            "2026-04-23T10:00:00Z"
        );

        when(supportFeedbackService.getAllFeedback()).thenReturn(List.of(entry));

        mockMvc.perform(get("/api/admin/feedback"))
            .andExpect(status().isOk())
            .andExpect(content().contentType(MediaType.APPLICATION_JSON))
            .andExpect(jsonPath("$[0].id").value("fb-1"))
            .andExpect(jsonPath("$[0].email").value("user@example.com"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void getSupportFeedback_Failure() throws Exception {
        when(supportFeedbackService.getAllFeedback()).thenThrow(new RuntimeException("db unavailable"));

        mockMvc.perform(get("/api/admin/feedback"))
            .andExpect(status().isInternalServerError())
            .andExpect(jsonPath("$.error").value("Failed to retrieve feedback: db unavailable"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateSupportFeedbackStatus_Success() throws Exception {
        when(supportFeedbackService.updateFeedbackStatus("fb-1", "resolved")).thenReturn("RESOLVED");

        mockMvc.perform(patch("/api/admin/feedback/fb-1/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"resolved\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message").value("Feedback status updated successfully"))
            .andExpect(jsonPath("$.status").value("RESOLVED"));

        verify(supportFeedbackService).updateFeedbackStatus("fb-1", "resolved");
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateSupportFeedbackStatus_InvalidStatus() throws Exception {
        when(supportFeedbackService.updateFeedbackStatus("fb-1", "invalid"))
            .thenThrow(new IllegalArgumentException("Invalid status. Allowed values: OPEN, IN_PROGRESS, RESOLVED"));

        mockMvc.perform(patch("/api/admin/feedback/fb-1/status")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"invalid\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Invalid status. Allowed values: OPEN, IN_PROGRESS, RESOLVED"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateUserRole_Success() throws Exception {
        when(adminService.updateUserRole(USER_ID, "admin")).thenReturn("admin");

        mockMvc.perform(patch("/api/admin/users/" + USER_ID + "/role")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"admin\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.userId").value(USER_ID))
            .andExpect(jsonPath("$.role").value("admin"));

        verify(adminService).updateUserRole(USER_ID, "admin");
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateUserRole_InvalidRole() throws Exception {
        when(adminService.updateUserRole(USER_ID, "superadmin"))
            .thenThrow(new IllegalArgumentException("Invalid role. Allowed values: admin, user"));

        mockMvc.perform(patch("/api/admin/users/" + USER_ID + "/role")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"superadmin\"}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("Invalid role. Allowed values: admin, user"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateUserRole_MissingRole() throws Exception {
        mockMvc.perform(patch("/api/admin/users/" + USER_ID + "/role")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").exists());

        verifyNoInteractions(adminService);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateUserRole_UserNotFound() throws Exception {
        when(adminService.updateUserRole(USER_ID, "user"))
            .thenThrow(new UserNotFoundException("User not found: " + USER_ID));

        mockMvc.perform(patch("/api/admin/users/" + USER_ID + "/role")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"user\"}"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.error").value("User not found: " + USER_ID));
    }

    @Test
    @WithMockUser(roles = "USER")
    void updateUserRole_ForbiddenForNonAdmin() throws Exception {
        mockMvc.perform(patch("/api/admin/users/" + USER_ID + "/role")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"admin\"}"))
            .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }

    @Test
    void updateUserRole_ForbiddenWhenUnauthenticated() throws Exception {
        mockMvc.perform(patch("/api/admin/users/" + USER_ID + "/role")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"admin\"}"))
            .andExpect(status().isForbidden());

        verifyNoInteractions(adminService);
    }
}
