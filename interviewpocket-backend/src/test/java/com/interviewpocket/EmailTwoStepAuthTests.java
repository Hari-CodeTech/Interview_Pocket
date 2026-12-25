package com.interviewpocket;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.interviewpocket.model.EmailVerificationOtp;
import com.interviewpocket.model.User;
import com.interviewpocket.repository.EmailVerificationOtpRepository;
import com.interviewpocket.repository.UserRepository;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import jakarta.mail.internet.MimeMultipart;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest(properties = {
        "spring.mail.username=noreply@interviewpocket.test",
        "spring.mail.password=test-app-password",
        "app.mail.from=noreply@interviewpocket.test",
        "app.auth.require-email-otp=true",
        "app.auth.require-login-two-step=true"
})
@AutoConfigureMockMvc
@Transactional
class EmailTwoStepAuthTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private EmailVerificationOtpRepository otpRepository;

    @Autowired
    private UserRepository userRepository;

    @MockBean
    private JavaMailSender mailSender;

    @BeforeEach
    void setUpMailMock() {
        when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage(Session.getInstance(new Properties())));
    }

    private String extractOtpFromLastSentEmail() throws Exception {
        ArgumentCaptor<MimeMessage> captor = ArgumentCaptor.forClass(MimeMessage.class);
        verify(mailSender, atLeastOnce()).send(captor.capture());
        MimeMessage last = captor.getValue();
        Object content = last.getContent();
        String text = extractText(content);
        Matcher m = Pattern.compile("\\b([0-9]{6})\\b").matcher(text);
        assertTrue(m.find(), "Expected a 6-digit OTP code in email body: " + text);
        return m.group(1);
    }

    private String extractText(Object content) throws Exception {
        if (content instanceof String s) return s;
        if (content instanceof MimeMultipart mp) {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < mp.getCount(); i++) {
                sb.append(extractText(mp.getBodyPart(i).getContent())).append("\n");
            }
            return sb.toString();
        }
        return String.valueOf(content);
    }

    @Test
    void testProvidersStatusReflectsRealConfig() throws Exception {
        mockMvc.perform(get("/api/auth/providers-status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.emailOtpConfigured").value(true))
                .andExpect(jsonPath("$.googleConfigured").value(false))
                .andExpect(jsonPath("$.cooldownSeconds").value(45));
    }

    @Test
    void testRegistrationSendOtpStoresBcryptHashAndSendsEmail() throws Exception {
        String email = "otp.hash.test@example.com";
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));

        String sentOtp = extractOtpFromLastSentEmail();
        EmailVerificationOtp stored = otpRepository.findByEmailIgnoreCase(email).orElseThrow();
        assertNotEquals(sentOtp, stored.getOtpHash(), "OTP must be hashed, never stored in plaintext");
        assertTrue(stored.getOtpHash().startsWith("$2"), "OTP hash must use BCrypt");
        assertFalse(Boolean.TRUE.equals(stored.getIsVerified()));
    }

    @Test
    void testDuplicateEmailRejectedOnSendOtp() throws Exception {
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", "admin@interviewpocket.com"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("An account with this email address already exists. Please sign in."));

        verify(mailSender, never()).send(any(MimeMessage.class));
    }

    @Test
    void testResendCooldownEnforced() throws Exception {
        String email = "cooldown.test@example.com";
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Please wait")));
    }

    @Test
    void testWrongOtpIncrementsAttemptsAndLocksAfterFiveFailures() throws Exception {
        String email = "lockout.test@example.com";
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isOk());

        String realOtp = extractOtpFromLastSentEmail();
        String wrongOtp = realOtp.equals("000000") ? "111111" : "000000";

        for (int i = 0; i < 5; i++) {
            mockMvc.perform(post("/api/auth/verify-otp")
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(objectMapper.writeValueAsString(Map.of("email", email, "otp", wrongOtp))))
                    .andExpect(status().isBadRequest());
        }

        // Even the real OTP must now fail after 5 failed attempts
        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "otp", realOtp))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Too many incorrect attempts")));
    }

    @Test
    void testExpiredOtpRejected() throws Exception {
        String email = "expired.test@example.com";
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isOk());

        String realOtp = extractOtpFromLastSentEmail();
        EmailVerificationOtp stored = otpRepository.findByEmailIgnoreCase(email).orElseThrow();
        stored.setExpiresAt(LocalDateTime.now().minusMinutes(1));
        otpRepository.saveAndFlush(stored);

        mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "otp", realOtp))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("expired")));
    }

    @Test
    void testRegisterWithoutVerificationTokenRejected() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Bypass Attempt",
                                "email", "bypass.test@example.com",
                                "password", "Password123!"
                        ))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("Email verification is required")));
    }

    @Test
    void testFullTwoStepRegistrationAndTwoStepLoginLifecycle() throws Exception {
        String email = "twostep.student@example.com";
        String password = "StrongPassword123!";

        // 1. Send real registration OTP
        mockMvc.perform(post("/api/auth/send-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email))))
                .andExpect(status().isOk());

        String regOtp = extractOtpFromLastSentEmail();

        // 2. Verify registration OTP -> receive email_register verificationToken
        MvcResult verifyRes = mockMvc.perform(post("/api/auth/verify-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of("email", email, "otp", regOtp))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.verified").value(true))
                .andReturn();

        Map<String, Object> verifyBody = objectMapper.readValue(verifyRes.getResponse().getContentAsString(), new TypeReference<>() {});
        String verificationToken = String.valueOf(verifyBody.get("verificationToken"));

        // Ensure verificationToken cannot be misused as an API auth Bearer token
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + verificationToken))
                .andExpect(status().isUnauthorized());

        // 3. Complete registration using verificationToken
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "fullName", "Verified Student",
                                "email", email,
                                "password", password,
                                "verificationToken", verificationToken
                        ))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        User createdUser = userRepository.findByEmail(email).orElseThrow();
        assertTrue(Boolean.TRUE.equals(createdUser.getIsEmailVerified()));
        assertTrue(otpRepository.findByEmailIgnoreCase(email).isEmpty(), "Used OTP record must be consumed");

        // 4. Verify session JWT works on /api/auth/me
        Map<String, Object> regBody = objectMapper.readValue(regRes.getResponse().getContentAsString(), new TypeReference<>() {});
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + regBody.get("token")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));

        // 5. Sign in -> should require Two-Step Login OTP instead of issuing session JWT immediately
        reset(mailSender);
        when(mailSender.createMimeMessage()).thenAnswer(inv -> new MimeMessage(Session.getInstance(new Properties())));

        MvcResult loginStep1 = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", email,
                                "password", password
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.requiresTwoStep").value(true))
                .andExpect(jsonPath("$.twoStepToken").isNotEmpty())
                .andExpect(jsonPath("$.token").doesNotExist())
                .andReturn();

        Map<String, Object> loginStep1Body = objectMapper.readValue(loginStep1.getResponse().getContentAsString(), new TypeReference<>() {});
        String twoStepToken = String.valueOf(loginStep1Body.get("twoStepToken"));

        // Ensure twoStepToken cannot access /api/auth/me directly
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + twoStepToken))
                .andExpect(status().isUnauthorized());

        String loginOtp = extractOtpFromLastSentEmail();

        // 6. Wrong login OTP rejected
        String wrongLoginOtp = loginOtp.equals("000000") ? "111111" : "000000";
        mockMvc.perform(post("/api/auth/verify-login-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "twoStepToken", twoStepToken,
                                "otp", wrongLoginOtp
                        ))))
                .andExpect(status().isBadRequest());

        // 7. Correct login OTP issues full session JWT and consumes OTP
        MvcResult loginStep2 = mockMvc.perform(post("/api/auth/verify-login-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "twoStepToken", twoStepToken,
                                "otp", loginOtp
                        ))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.email").value(email))
                .andReturn();

        Map<String, Object> loginStep2Body = objectMapper.readValue(loginStep2.getResponse().getContentAsString(), new TypeReference<>() {});
        mockMvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + loginStep2Body.get("token")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));

        // 8. Replaying the same login OTP fails
        mockMvc.perform(post("/api/auth/verify-login-otp")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "twoStepToken", twoStepToken,
                                "otp", loginOtp
                        ))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testGoogleAuthRejectsUnverifiedEmailPayload() throws Exception {
        mockMvc.perform(post("/api/auth/google")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(Map.of(
                                "email", "admin@interviewpocket.com",
                                "name", "Fake Admin"
                        ))))
                .andExpect(status().isBadRequest());
    }
}
