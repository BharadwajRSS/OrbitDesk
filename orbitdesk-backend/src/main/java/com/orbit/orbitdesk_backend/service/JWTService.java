package com.orbit.orbitdesk_backend.service;

import com.orbit.orbitdesk_backend.entity.UserEntity;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Function;
import org.springframework.beans.factory.annotation.Value;


@Service
public class JWTService
{
    private final String secretKey;
    private final Function<Claims , String> getSubject = Claims::getSubject;
    private final Function<Claims, Date> getExpirationDate = Claims::getExpiration;
   /* public JWTService() /// This was used to generate jwt key from code itself which changes after every app restart
    {

        try
        {
            KeyGenerator keyGen = KeyGenerator.getInstance("HmacSHA256");
            SecretKey sk = keyGen.generateKey();
            secretKey = Base64.getEncoder().encodeToString(sk.getEncoded());
        }
        catch (NoSuchAlgorithmException e)
        {
            throw new RuntimeException(e);
        }

    }*/

    //New constructor method to not change the key after every restart
    public JWTService(@Value("${jwt.secret}") String secretKey)
    {
        this.secretKey = secretKey;
    }
    public String generateToken(String email)
    {
        Map<String, Object> claims = new HashMap<>();
        return Jwts.builder().
                claims().
                add(claims).
                subject(email).
                issuedAt(new Date(System.currentTimeMillis())).
                expiration(new Date(System.currentTimeMillis() + 30L * 60 * 1000)).
                and().
                signWith(getSecretKey()).compact();
    }

    private SecretKey getSecretKey()
    {
        byte[] sk = Base64.getDecoder().decode(secretKey);
        return Keys.hmacShaKeyFor(sk);
    }

    public String extractEmail(String token)
    {
        return extractClaims(token, getSubject);
    }

    private Date extractExpiration(String token)
    {
        return extractClaims(token, getExpirationDate);
    }

    private <T> T extractClaims(String token, Function<Claims, T> claimResolver)
    {
        final Claims claims = extractAllClaims(token);
        return claimResolver.apply(claims);
    }

    private Claims extractAllClaims(String token)
    {
        return  Jwts.parser().verifyWith(getSecretKey()).build().parseSignedClaims(token).getPayload();
    }

    public boolean validateToken(String token, UserDetails userDetails)
    {
        final String getEmail = extractEmail(token);
        return (getEmail.equals(userDetails.getUsername()) && !isTokenExpired(token));
    }

    private boolean isTokenExpired(String token)
    {
        return extractExpiration(token).before(new Date());
    }
}
