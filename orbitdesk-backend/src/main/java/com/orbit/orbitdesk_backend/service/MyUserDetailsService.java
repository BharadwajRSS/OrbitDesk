package com.orbit.orbitdesk_backend.service;

import com.orbit.orbitdesk_backend.entity.UserEntity;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import com.orbit.orbitdesk_backend.repository.UserRepository;

@Service
public class MyUserDetailsService implements UserDetailsService
{
   // @Autowired
    private final UserRepository userRepository;
    public MyUserDetailsService(UserRepository userRepository)
    {
        this.userRepository = userRepository;
    }
    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException
    {
        UserEntity userDetails = userRepository.findByEmail(email).
                orElseThrow(()->new UsernameNotFoundException("User not found"));
        return new UserEntityPrincipal(userDetails);

        /*Optional<UserEntity> userDetails = userRepository.findByEmail(email);
        if(userDetails.isPresent())
        {
            return new UserEntityPrincipal(userDetails.get());
        }
        throw new UsernameNotFoundException("User Not found");*/
    }
}