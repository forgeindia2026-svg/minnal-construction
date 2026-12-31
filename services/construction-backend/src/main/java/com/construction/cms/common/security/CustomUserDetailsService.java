package com.construction.cms.common.security;

import com.construction.cms.auth.entity.User;
import com.construction.cms.auth.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public CustomUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String identifier) throws UsernameNotFoundException {
        String clean = identifier != null ? identifier.trim() : "";
        User user;
        if (clean.contains("@")) {
            user = userRepository.findByEmailIgnoreCase(clean)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        } else {
            String digits = normalizeLast10(clean);
            user = userRepository.findAll().stream()
                    .filter(u -> digits.length() >= 8 && digits.equals(normalizeLast10(u.getPhone())))
                    .findFirst()
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        }
        return new UserPrincipal(user);
    }

    private String normalizeLast10(String raw) {
        if (raw == null) return "";
        String d = raw.replaceAll("\\D", "");
        return d.length() > 10 ? d.substring(d.length() - 10) : d;
    }
}
