package com.interviewpocket.service;

import com.interviewpocket.model.EmailVerificationOtp;
import com.interviewpocket.repository.EmailVerificationOtpRepository;
import com.interviewpocket.repository.UserRepository;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.LocalDateTime;

/**
 * Handles real-time 6-digit email OTP generation, BCrypt hashing, rate-limited SMTP delivery,
 * attempt-capped verification, and single-use invalidation using email_verification_otps.
 */
@Service
public class EmailOtpService {

    private static final Logger logger = LoggerFactory.getLogger(EmailOtpService.class);
    public static final int OTP_EXPIRY_MINUTES = 10;
    public static final int RESEND_COOLDOWN_SECONDS = 45;
    public static final int MAX_VERIFY_ATTEMPTS = 5;

    private final EmailVerificationOtpRepository otpRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JavaMailSender mailSender;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${spring.mail.username:}")
    private String mailUsername;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${app.mail.from:}")
    private String mailFrom;

    public EmailOtpService(
            EmailVerificationOtpRepository otpRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JavaMailSender mailSender) {
        this.otpRepository = otpRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.mailSender = mailSender;
    }

    public boolean isSmtpConfigured() {
        return mailUsername != null && !mailUsername.trim().isEmpty()
                && mailPassword != null && !mailPassword.trim().isEmpty();
    }

    /**
     * Generates and emails a 6-digit verification code for new account registration.
     */
    @Transactional
    public void sendRegistrationOtp(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email address already exists. Please sign in.");
        }
        issueAndSendOtp(email, "InterviewPocket Verification Code", "complete your account registration");
    }

    /**
     * Generates and emails a 6-digit two-step login verification code for an existing account.
     */
    @Transactional
    public void sendLoginTwoStepOtp(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        issueAndSendOtp(email, "InterviewPocket Two-Step Sign-In Code", "complete your sign-in");
    }

    /**
     * Verifies a 6-digit code against the stored BCrypt hash, enforcing expiry and max 5 attempts.
     * Uses noRollbackFor so failed attempt counters persist in the database.
     */
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void verifyOtpCode(String rawEmail, String rawOtp) {
        String email = normalizeEmail(rawEmail);
        String otp = rawOtp == null ? "" : rawOtp.trim();
        if (!otp.matches("^[0-9]{6}$")) {
            throw new IllegalArgumentException("Verification code must be exactly 6 digits.");
        }

        EmailVerificationOtp record = otpRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("No active verification code found for this email. Please request a new code."));

        if (Boolean.TRUE.equals(record.getIsVerified())) {
            throw new IllegalArgumentException("This verification code has already been used. Please request a new code.");
        }

        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Verification code has expired. Please request a new code.");
        }

        int currentAttempts = record.getAttempts() != null ? record.getAttempts() : 0;
        if (currentAttempts >= MAX_VERIFY_ATTEMPTS) {
            throw new IllegalArgumentException("Too many incorrect attempts. Please request a new verification code.");
        }

        if (!passwordEncoder.matches(otp, record.getOtpHash())) {
            record.setAttempts(currentAttempts + 1);
            otpRepository.save(record);
            int remaining = MAX_VERIFY_ATTEMPTS - (currentAttempts + 1);
            if (remaining <= 0) {
                throw new IllegalArgumentException("Incorrect verification code. Maximum attempts reached—please request a new code.");
            }
            throw new IllegalArgumentException("Invalid verification code. " + remaining + " attempt(s) remaining.");
        }

        record.setIsVerified(true);
        otpRepository.save(record);
    }

    /**
     * Ensures an active, verified OTP record exists for this email before account creation.
     */
    @Transactional(readOnly = true)
    public void assertVerifiedOtpPresent(String rawEmail) {
        String email = normalizeEmail(rawEmail);
        EmailVerificationOtp record = otpRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new IllegalArgumentException("Email verification has not been completed. Please verify your email code first."));
        if (!Boolean.TRUE.equals(record.getIsVerified())) {
            throw new IllegalArgumentException("Please verify your 6-digit email code before creating an account.");
        }
        if (record.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Your verification code has expired. Please request a new code.");
        }
    }

    /**
     * Marks/consumes the OTP record after successful registration or 2FA login so it cannot be reused.
     */
    @Transactional
    public void consumeOtpRecord(String rawEmail) {
        if (rawEmail == null || rawEmail.isBlank()) return;
        otpRepository.deleteByEmailIgnoreCase(rawEmail.trim().toLowerCase());
    }

    private void issueAndSendOtp(String email, String subject, String purposePhrase) {
        if (!isSmtpConfigured()) {
            throw new IllegalStateException(
                    "Email verification is temporarily unavailable because SMTP mail delivery is not configured yet."
            );
        }

        LocalDateTime now = LocalDateTime.now();
        EmailVerificationOtp existing = otpRepository.findByEmailIgnoreCase(email).orElse(null);
        if (existing != null && existing.getLastSentAt() != null) {
            long elapsedSeconds = Duration.between(existing.getLastSentAt(), now).getSeconds();
            if (elapsedSeconds >= 0 && elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
                long waitSeconds = RESEND_COOLDOWN_SECONDS - elapsedSeconds;
                throw new IllegalArgumentException("Please wait " + waitSeconds + "s before requesting a new verification code.");
            }
        }

        String otp = String.format("%06d", 100000 + secureRandom.nextInt(900000));
        String otpHash = passwordEncoder.encode(otp);

        sendEmailMessage(email, subject, otp, purposePhrase);

        EmailVerificationOtp record = existing != null ? existing : new EmailVerificationOtp();
        record.setEmail(email);
        record.setOtpHash(otpHash);
        record.setExpiresAt(now.plusMinutes(OTP_EXPIRY_MINUTES));
        record.setAttempts(0);
        record.setIsVerified(false);
        record.setLastSentAt(now);
        if (record.getCreatedAt() == null) {
            record.setCreatedAt(now);
        }
        otpRepository.save(record);
        logger.info("Sent real-time verification code via SMTP to {}", email);
    }

    private void sendEmailMessage(String toEmail, String subject, String otp, String purposePhrase) {
        try {
            MimeMessage mimeMessage = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true, "UTF-8");

            String senderAddress = (mailFrom != null && !mailFrom.trim().isEmpty())
                    ? mailFrom.trim()
                    : mailUsername.trim();
            helper.setFrom(senderAddress);
            helper.setTo(toEmail);
            helper.setSubject(subject);

            String plainText = "Your InterviewPocket verification code is: " + otp
                    + "\n\nEnter this 6-digit code to " + purposePhrase + "."
                    + "\nThis code expires in " + OTP_EXPIRY_MINUTES + " minutes."
                    + "\nIf you did not request this code, you can ignore this email.";

            String htmlBody = "<div style=\"font-family:Inter,Arial,sans-serif;max-width:480px;margin:0 auto;padding:24px;border:1px solid #E2E8F0;border-radius:12px;background:#FFFFFF;color:#0F172A;\">"
                    + "<h2 style=\"margin:0 0 12px 0;color:#14213D;\">InterviewPocket Verification</h2>"
                    + "<p style=\"margin:0 0 16px 0;font-size:14px;color:#475569;\">Use the 6-digit verification code below to " + purposePhrase + ":</p>"
                    + "<div style=\"font-size:28px;font-weight:700;letter-spacing:6px;text-align:center;padding:14px 20px;margin:0 0 18px 0;background:#F8FAFC;border:1px solid #CBD5E1;border-radius:10px;color:#14213D;\">"
                    + otp
                    + "</div>"
                    + "<p style=\"margin:0;font-size:12px;color:#64748B;\">This code expires in " + OTP_EXPIRY_MINUTES + " minutes. Never share this code with anyone.</p>"
                    + "</div>";

            helper.setText(plainText, htmlBody);
            mailSender.send(mimeMessage);
        } catch (Exception e) {
            logger.error("SMTP delivery failed for {}: {}", toEmail, e.getMessage());
            throw new IllegalStateException("Failed to send verification email via SMTP: " + e.getMessage());
        }
    }

    private String normalizeEmail(String rawEmail) {
        String email = rawEmail == null ? "" : rawEmail.trim().toLowerCase();
        if (email.isEmpty() || !email.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new IllegalArgumentException("Please enter a valid email address.");
        }
        return email;
    }
}
