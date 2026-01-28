package com.carbayo.gramolapp.controller;

import com.carbayo.gramolapp.service.UserService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.doThrow;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.carbayo.gramolapp.entity.User;
import java.util.List;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

@WebMvcTest(UserController.class)
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private UserService userService;

    @Test
    void getActiveBars_ShouldReturnList() throws Exception {
        User user = new User();
        user.setBarName("Bar");
        when(userService.getActiveBars()).thenReturn(List.of(user));

        mockMvc.perform(get("/api/users/bars")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk());
    }

    @Test
    void register_ShouldReturnOk_WhenDataIsValid() throws Exception {
        doNothing().when(userService).register(anyString(), anyString(), anyString(), anyString(), anyString(), anyString());

        String jsonBody = "{" +
                "\"bar\":\"My Bar\"," +
                "\"email\":\"bar@test.com\"," +
                "\"pwd1\":\"password\"," +
                "\"pwd2\":\"password\"," +
                "\"clientId\":\"123\"," +
                "\"clientSecret\":\"456\"," +
                "\"signature\":\"data:image/png;base64,test\"" +
                "}";

        mockMvc.perform(post("/api/users/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonBody))
                .andExpect(status().isOk());
    }

    @Test
    void register_ShouldReturnNotAcceptable_WhenPasswordsDoNotMatch() throws Exception {
        String jsonBody = "{" +
                "\"bar\":\"My Bar\"," +
                "\"email\":\"bar@test.com\"," +
                "\"pwd1\":\"password\"," +
                "\"pwd2\":\"different\"," +
                "\"clientId\":\"123\"," +
                "\"clientSecret\":\"456\"" +
                "}";

        mockMvc.perform(post("/api/users/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonBody))
                .andExpect(status().isNotAcceptable());
    }

    @Test
    void register_ShouldReturnConflict_WhenUserAlreadyExists() throws Exception {
        doThrow(new Exception("User exists")).when(userService).register(anyString(), anyString(), anyString(), anyString(), anyString(), anyString());

        String jsonBody = "{" +
                "\"bar\":\"My Bar\"," +
                "\"email\":\"bar@test.com\"," +
                "\"pwd1\":\"password\"," +
                "\"pwd2\":\"password\"," +
                "\"clientId\":\"123\"," +
                "\"clientSecret\":\"456\"," +
                "\"signature\":\"data:image/png;base64,test\"" +
                "}";

        mockMvc.perform(post("/api/users/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(jsonBody))
                .andExpect(status().isConflict());
    }
}
