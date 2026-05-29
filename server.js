const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
require('dotenv').config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Configuración del transporter de nodemailer - VERSIÓN CORREGIDA
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Verificar conexión
transporter.verify((error, success) => {
  if (error) {
    console.error('❌ Error de conexión con Gmail:', error.message);
  } else {
    console.log('✅ Conexión con Gmail establecida correctamente');
  }
});

// Ruta de prueba
app.get('/api/test', (req, res) => {
  res.json({ message: '¡El backend está funcionando correctamente!' });
});

// Ruta para contacto
app.post('/api/contacto', async (req, res) => {
  const { name, email, message } = req.body;
  
  console.log('📩 Mensaje recibido:', { name, email, message });
  
  try {
    await transporter.sendMail({
      from: `"${name}" <${email}>`,
      to: process.env.EMAIL_USER,
      subject: `Nuevo mensaje de contacto de ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
          <h2 style="color: #1a6fd4;">📩 Nuevo mensaje de contacto</h2>
          <p><strong>👤 Nombre:</strong> ${name}</p>
          <p><strong>📧 Correo:</strong> ${email}</p>
          <p><strong>💬 Mensaje:</strong></p>
          <div style="background: #f5f7fa; padding: 15px; border-radius: 8px; margin-top: 10px;">
            ${message}
          </div>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e0e0e0;" />
          <p style="color: #666; font-size: 12px;">Mensaje enviado desde rivera-tech-group.com</p>
        </div>
      `
    });
    
    // Enviar confirmación al usuario
    await transporter.sendMail({
      from: `"Rivera Tech Group" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Hemos recibido tu mensaje - Rivera Tech Group',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
          <div style="text-align: center;">
            <h2 style="color: #1a6fd4;">✨ ¡Gracias por contactarnos, ${name}!</h2>
          </div>
          <p>Hemos recibido tu mensaje correctamente y nos pondremos en contacto contigo en menos de 24 horas.</p>
          <div style="background: #f5f7fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <p><strong>📋 Tu mensaje:</strong></p>
            <p style="margin: 10px 0 0 0;">${message}</p>
          </div>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e0e0e0;" />
          <p style="color: #666; font-size: 12px;">Rivera Tech Group - Soluciones Tecnológicas de Vanguardia</p>
        </div>
      `
    });
    
    console.log('✅ Correo enviado exitosamente');
    res.json({ success: true, message: 'Mensaje enviado correctamente' });
    
  } catch (error) {
    console.error('❌ Error al enviar correo:', error.message);
    res.status(500).json({ success: false, message: 'Error al enviar el mensaje' });
  }
});

// Ruta para cotización
app.post('/api/cotizacion', async (req, res) => {
  const { name, email, service, message } = req.body;
  
  console.log('📊 Cotización solicitada:', { name, email, service, message });
  
  try {
    await transporter.sendMail({
      from: `"${name}" <${email}>`,
      to: process.env.EMAIL_USER,
      subject: `📊 Nueva solicitud de cotización - ${service || 'Plan no especificado'}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px;">
          <h2 style="color: #1a6fd4;">📊 Nueva solicitud de cotización</h2>
          <p><strong>👤 Nombre:</strong> ${name}</p>
          <p><strong>📧 Correo:</strong> ${email}</p>
          <p><strong>🎯 Servicio de interés:</strong> ${service || 'No especificado'}</p>
          <p><strong>💬 Mensaje:</strong></p>
          <div style="background: #f5f7fa; padding: 15px; border-radius: 8px; margin-top: 10px;">
            ${message || 'Sin mensaje adicional'}
          </div>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e0e0e0;" />
          <p style="color: #666; font-size: 12px;">Solicitud enviada desde rivera-tech-group.com</p>
        </div>
      `
    });
    
    console.log('✅ Cotización enviada exitosamente');
    res.json({ success: true, message: 'Solicitud enviada correctamente' });
    
  } catch (error) {
    console.error('❌ Error al enviar cotización:', error.message);
    res.status(500).json({ success: false, message: 'Error al enviar la solicitud' });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📧 Enviando correos a: ${process.env.EMAIL_USER}`);
});