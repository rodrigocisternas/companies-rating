package com.companies.rating.controller;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
        String raw = args.length > 0 ? args[0] : "adm";
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder(10);
        System.out.println(encoder.encode(raw));
    }

}
