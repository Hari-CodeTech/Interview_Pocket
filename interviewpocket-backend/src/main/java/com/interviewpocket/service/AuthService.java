package com.interviewpocket.service;

import com.interviewpocket.dto.AuthRequest;
import com.interviewpocket.dto.AuthResponse;
import com.interviewpocket.dto.GoogleAuthRequest;
import com.interviewpocket.dto.LoginTwoStepRequest;
import com.interviewpocket.dto.RegisterRequest;
import com.interviewpocket.dto.SendOtpRequest;
import com.interviewpocket.dto.UserDto;
import com.interviewpocket.dto.VerifyOtpRequest;
import com.interviewpocket.model.Role;
import com.interviewpocket.model.User;
import com.interviewpocket.repository.RoleRepository;
import com.interviewpocket.repository.UserRepository;
import com.interviewpocket.security.CustomUserDetails;
import com.interviewpocket.security.JwtTokenProvider;
import io.jsonwebtoken.Claims;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class AuthService {

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;
    private final GoogleTokenVerifierService googleTokenVerifierService;
    private final EmailOtpService emailOtpService;
    private final SecureRandom secureRandom = new SecureRandom();

    @Value("${app.auth.require-email-otp:true}")
    private boolean requireEmailOtp = true;

    @Value("${app.auth.require-login-two-step:true}")
    private boolean requireLoginTwoStep = true;

    public AuthService(AuthenticationManager authenticationManager,
                       UserRepository userRepository,
                       RoleRepository roleRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider,
                       GoogleTokenVerifierService googleTokenVerifierService,
                       EmailOtpService emailOtpService) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
        this.googleTokenVerifierService = googleTokenVerifierService;
        this.emailOtpService = emailOtpService;
    }

    /**
     * Authenticates user using Email OR Username + Password.
     * For email-verified accounts when SMTP is configured and login two-step is enabled,
     * sends a real 6-digit verification code to the user's inbox and returns a scoped twoStepToken.
     */
    public Object login(AuthRequest request) {
        String identifier = request.getEmail();
        if (identifier == null || identifier.trim().isEmpty()) {
            identifier = request.getUsername();
        }

        if (identifier == null || identifier.trim().isEmpty()) {
            throw new IllegalArgumentException("Email address or username is required.");
        }
        if (request.getPassword() == null || request.getPassword().isEmpty()) {
            throw new IllegalArgumentException("Password is required.");
        }

        identifier = identifier.trim().toLowerCase();

        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(identifier, request.getPassword())
        );

        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        User user = userDetails.getUser();

        if (requireLoginTwoStep && emailOtpService.isSmtpConfigured() && Boolean.TRUE.equals(user.getIsEmailVerified())) {
            emailOtpService.sendLoginTwoStepOtp(user.getEmail());
            String twoStepToken = tokenProvider.generateLoginTwoStepToken(user.getUsername(), user.getEmail());
            Map<String, Object> twoStepChallenge = new LinkedHashMap<>();
            twoStepChallenge.put("requiresTwoStep", true);
            twoStepChallenge.put("email", user.getEmail());
            twoStepChallenge.put("twoStepToken", twoStepToken);
            twoStepChallenge.put("expiresInMinutes", EmailOtpService.OTP_EXPIRY_MINUTES);
            return twoStepChallenge;
        }

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = tokenProvider.generateToken(authentication);

        List<String> roles = userDetails.getAuthorities().stream()
                .map(item -> item.getAuthority())
                .collect(Collectors.toList());

        String primaryRole = user.getRole() != null ? user.getRole() : (!roles.isEmpty() ? roles.get(0) : "ROLE_USER");

        return new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                primaryRole
        );
    }

    /**
     * Completes two-step login verification using the emailed 6-digit OTP and scoped twoStepToken.
     */
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public AuthResponse verifyLoginTwoStepOtp(LoginTwoStepRequest request) {
        Claims claims;
        try {
            claims = tokenProvider.parseLoginTwoStepToken(request.getTwoStepToken().trim());
        } catch (Exception e) {
            throw new IllegalArgumentException("Your two-step login session expired. Please sign in with your password again.");
        }

        String username = claims.getSubject();
        String email = claims.get("email", String.class);
        if (username == null || email == null || email.isBlank()) {
            throw new IllegalArgumentException("Invalid two-step login session.");
        }

        emailOtpService.verifyOtpCode(email, request.getOtp());
        emailOtpService.consumeOtpRecord(email);

        User user = userRepository.findByUsername(username)
                .or(() -> userRepository.findByEmail(email))
                .orElseThrow(() -> new UsernameNotFoundException("User account not found."));

        String jwt = tokenProvider.generateTokenFromUsername(user.getUsername());
        String primaryRole = user.getRole() != null ? user.getRole() : "ROLE_USER";

        return new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                primaryRole
        );
    }

    /**
     * Resends the two-step login verification code using the active scoped twoStepToken.
     */
    public Map<String, Object> resendLoginTwoStepOtp(String twoStepToken) {
        Claims claims;
        try {
            claims = tokenProvider.parseLoginTwoStepToken(twoStepToken == null ? "" : twoStepToken.trim());
        } catch (Exception e) {
            throw new IllegalArgumentException("Your two-step login session expired. Please sign in again.");
        }
        String email = claims.get("email", String.class);
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Invalid two-step login session.");
        }
        emailOtpService.sendLoginTwoStepOtp(email);
        return Map.of(
                "message", "A new 6-digit verification code has been sent to " + email + ".",
                "email", email,
                "cooldownSeconds", EmailOtpService.RESEND_COOLDOWN_SECONDS
        );
    }

    public Map<String, Object> sendRegistrationOtp(SendOtpRequest request) {
        emailOtpService.sendRegistrationOtp(request.getEmail());
        String email = request.getEmail().trim().toLowerCase();
        return Map.of(
                "message", "Verification code sent to " + email + ". Please check your inbox.",
                "email", email,
                "expiresInMinutes", EmailOtpService.OTP_EXPIRY_MINUTES,
                "cooldownSeconds", EmailOtpService.RESEND_COOLDOWN_SECONDS
        );
    }

    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public Map<String, Object> verifyRegistrationOtp(VerifyOtpRequest request) {
        String email = request.getEmail().trim().toLowerCase();
        emailOtpService.verifyOtpCode(email, request.getOtp());
        String verificationToken = tokenProvider.generateEmailVerificationToken(email);
        return Map.of(
                "verified", true,
                "email", email,
                "verificationToken", verificationToken,
                "message", "Email verified successfully."
        );
    }

    /**
     * Registers a new user with BCrypt password hashing and default ROLE_USER.
     * Requires real email OTP verification when app.auth.require-email-otp=true.
     */
    public AuthResponse register(RegisterRequest request) {
        if (request.getFullName() == null || request.getFullName().trim().isEmpty()) {
            throw new IllegalArgumentException("Full Name is required.");
        }

        String email = request.getEmail() != null ? request.getEmail().trim().toLowerCase() : "";
        if (email.isEmpty() || !email.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new IllegalArgumentException("Please provide a valid email address.");
        }

        if (request.getPassword() == null || request.getPassword().length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters long.");
        }

        // Email uniqueness validation
        if (userRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("An account with this email address already exists. Please sign in.");
        }

        if (requireEmailOtp) {
            if (request.getVerificationToken() == null || request.getVerificationToken().trim().isEmpty()) {
                throw new IllegalArgumentException("Email verification is required. Send and verify the 6-digit code sent to your email.");
            }
            String verifiedEmail;
            try {
                verifiedEmail = tokenProvider.parseEmailVerificationToken(request.getVerificationToken().trim());
            } catch (Exception e) {
                throw new IllegalArgumentException("Your email verification token is invalid or expired. Please verify your email again.");
            }
            if (!email.equals(verifiedEmail)) {
                throw new IllegalArgumentException("Verified email does not match the registration email address.");
            }
            emailOtpService.assertVerifiedOtpPresent(email);
        }

        // Generate username
        String username = request.getUsername();
        if (username == null || username.trim().isEmpty()) {
            String prefix = email.split("@")[0].replaceAll("[^a-zA-Z0-9_]", "");
            username = prefix + "_" + (100 + secureRandom.nextInt(900));
        } else {
            username = username.trim().toLowerCase();
        }

        if (userRepository.existsByUsername(username)) {
            username = username + "_" + (100 + secureRandom.nextInt(900));
        }

        // Create User entity with BCrypt password and default ROLE_USER
        User user = new User(
                username,
                email,
                passwordEncoder.encode(request.getPassword()),
                request.getFullName().trim()
        );
        user.setRole("ROLE_USER"); // Public registration is strictly ROLE_USER
        if (requireEmailOtp) {
            user.setIsEmailVerified(true);
        }

        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));
        user.setRoles(Set.of(userRole));

        user = userRepository.save(user);
        if (requireEmailOtp) {
            emailOtpService.consumeOtpRecord(email);
        }

        logger.info("Successfully registered user id={}, email={}, role={}, verified={}",
                user.getId(), user.getEmail(), user.getRole(), user.getIsEmailVerified());

        // Generate JWT token for immediate access
        String jwt = tokenProvider.generateTokenFromUsername(user.getUsername());

        return new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                "ROLE_USER"
        );
    }

    /**
     * Authenticates or registers a user using a cryptographically/OIDC-verified Google ID token
     * (or server-signed google_setup token during step 2 password completion).
     * Never trusts unverified client-supplied email or googleId fields.
     */
    public Object googleAuth(GoogleAuthRequest request) {
        String email;
        String verifiedName;
        String googleId;
        String picture;

        if (request.getSetupToken() != null && !request.getSetupToken().trim().isEmpty()) {
            try {
                Claims claims = tokenProvider.parseGoogleSetupToken(request.getSetupToken().trim());
                email = claims.getSubject() != null ? claims.getSubject().trim().toLowerCase() : "";
                verifiedName = claims.get("name", String.class);
                googleId = claims.get("googleId", String.class);
                picture = claims.get("picture", String.class);
            } catch (Exception e) {
                throw new IllegalArgumentException("Your Google sign-up session expired. Please sign in with Google again.");
            }
        } else {
            GoogleTokenVerifierService.VerifiedGoogleProfile verified =
                    googleTokenVerifierService.verifyIdToken(request.getIdToken());
            email = verified.email();
            verifiedName = verified.name();
            googleId = verified.googleId();
            picture = verified.picture();
        }

        if (email.isEmpty()) {
            throw new IllegalArgumentException("Verified Google account email is required.");
        }

        Optional<User> existingUserOpt = userRepository.findByEmail(email);

        if (existingUserOpt.isPresent()) {
            User user = existingUserOpt.get();
            if (request.getPassword() != null && !request.getPassword().isBlank()) {
                if (request.getPassword().trim().length() < 6) {
                    throw new IllegalArgumentException("Password must be at least 6 characters long.");
                }
                user.setPassword(passwordEncoder.encode(request.getPassword().trim()));
            }
            if ((user.getFullName() == null || user.getFullName().trim().isEmpty())
                    && verifiedName != null && !verifiedName.trim().isEmpty()) {
                user.setFullName(verifiedName.trim());
            }
            if (!Boolean.TRUE.equals(user.getIsEmailVerified())) {
                user.setIsEmailVerified(true);
            }
            user = userRepository.save(user);

            logger.info("Verified Google user authenticated: id={}, email={}", user.getId(), user.getEmail());
            String jwt = tokenProvider.generateTokenFromUsername(user.getUsername());
            String primaryRole = user.getRole() != null ? user.getRole() : "ROLE_USER";
            return new AuthResponse(
                    jwt,
                    user.getId(),
                    user.getUsername(),
                    user.getEmail(),
                    user.getFullName(),
                    primaryRole
            );
        }

        // New Google user: if no password provided yet, issue short-lived server-signed setupToken for step 2
        if (request.getPassword() == null || request.getPassword().trim().isEmpty()) {
            String displayName = (verifiedName != null && !verifiedName.trim().isEmpty())
                    ? verifiedName.trim()
                    : email.split("@")[0];
            String setupToken = tokenProvider.generateGoogleSetupToken(email, displayName, googleId, picture);
            Map<String, Object> prompt = new HashMap<>();
            prompt.put("isNewUser", true);
            prompt.put("email", email);
            prompt.put("name", displayName);
            prompt.put("googleId", googleId);
            prompt.put("picture", picture);
            prompt.put("setupToken", setupToken);
            return prompt;
        }

        if (request.getPassword().trim().length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters long.");
        }

        // New Google user with password supplied
        String fullName = (verifiedName != null && !verifiedName.trim().isEmpty())
                ? verifiedName.trim()
                : email.split("@")[0];

        String prefix = email.split("@")[0].replaceAll("[^a-zA-Z0-9_]", "");
        if (prefix.isEmpty()) {
            prefix = "google_user";
        }
        String username = prefix + "_g" + (100 + secureRandom.nextInt(900));
        if (userRepository.existsByUsername(username)) {
            username = username + "_" + (100 + secureRandom.nextInt(900));
        }

        User user = new User(
                username,
                email,
                passwordEncoder.encode(request.getPassword().trim()),
                fullName
        );
        user.setRole("ROLE_USER");
        user.setIsEmailVerified(true);

        Role userRole = roleRepository.findByName("ROLE_USER")
                .orElseGet(() -> roleRepository.save(new Role("ROLE_USER")));
        user.setRoles(Set.of(userRole));

        user = userRepository.save(user);
        logger.info("Registered new verified Google user: id={}, email={}, username={}", user.getId(), user.getEmail(), user.getUsername());

        String jwt = tokenProvider.generateTokenFromUsername(user.getUsername());
        return new AuthResponse(
                jwt,
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFullName(),
                "ROLE_USER"
        );
    }

    /**
     * Retrieves authenticated user's profile details without exposing password or sensitive info.
     */
    @Transactional(readOnly = true)
    public UserDto getUserProfile(String identifier) {
        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier))
                .orElseThrow(() -> new UsernameNotFoundException("User not found with identifier: " + identifier));

        return new UserDto(
                user.getId(),
                user.getFullName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }
}
