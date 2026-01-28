package com.carbayo.gramolapp.service;

import org.springframework.beans.factory.annotation.*;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * Servicio para envío de correos electrónicos.
 * Utiliza JavaMailSender configurado con credenciales de Gmail.
 */
@Service
public class EmailService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String mailUsername;
    

    /**
     * Envía un correo electrónico simple.
     * Usado para confirmación de registro y recuperación de contraseña.
     * @param to Dirección de email del destinatario
     * @param subject Asunto del correo
     * @param body Cuerpo del mensaje en texto plano
     */
    public void sendEmail(String to, String subject, String body) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom(mailUsername); // Debe coincidir con tu usuario en application.yaml
        message.setTo(to);
        message.setSubject(subject);
        message.setText(body);

        mailSender.send(message);
        System.out.println("Mail enviado a: " + to);
    }
}