package com.construction.cms.common.config;

import com.construction.cms.auth.entity.Role;
import com.construction.cms.auth.entity.User;
import com.construction.cms.auth.repository.RoleRepository;
import com.construction.cms.auth.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.Set;
import java.util.UUID;

@Component
@Profile("!prod")
public class DevDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);
    private static final UUID DEFAULT_COMPANY_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public DevDataSeeder(
            UserRepository userRepository,
            RoleRepository roleRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        Role superAdminRole = roleRepository.findByCompanyIdAndCode(DEFAULT_COMPANY_ID, "SUPER_ADMIN")
                .orElseThrow(() -> new IllegalStateException("SUPER_ADMIN role not seeded"));

        User admin = new User();
        admin.setCompanyId(DEFAULT_COMPANY_ID);
        admin.setEmail("admin@construction.local");
        admin.setFullName("System Super Admin");
        admin.setPasswordHash(passwordEncoder.encode("Admin@12345"));
        admin.setActive(true);
        admin.setRoles(Set.of(superAdminRole));
        userRepository.save(admin);

        log.info("Seeded default dev Super Admin user: admin@construction.local");
    }
}
