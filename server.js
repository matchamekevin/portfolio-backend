// Importation des modules nécessaires
import express from 'express'; // Framework web pour Node.js
import nodemailer from 'nodemailer'; // Module pour envoyer des emails via SMTP
import cors from 'cors'; // Middleware pour gérer les requêtes cross-origin
import dotenv from 'dotenv'; // Module pour charger les variables d'environnement

// Charger les variables d'environnement depuis le fichier .env
dotenv.config();

// Création de l'application Express
const app = express();

// Port du serveur (3001 par défaut)
const PORT = process.env.PORT || 3001;

// Middleware pour activer CORS (autoriser les requêtes depuis le frontend)
app.use(cors());

// Middleware pour parser le JSON dans le body des requêtes
app.use(express.json());

// Configuration du transporteur Gmail avec Nodemailer
const transporter = nodemailer.createTransport({
  service: 'gmail', // Utiliser le service Gmail
  auth: {
    user: process.env.GMAIL_USER, // Email Gmail depuis .env
    pass: process.env.GMAIL_PASS  // Mot de passe d'application Gmail depuis .env
  }
});

// Route POST pour envoyer un email depuis le formulaire de contact
app.post('/api/send-email', async (req, res) => {
  // Récupérer les données envoyées par le frontend
  const { user_name, user_email, message } = req.body;

  // Validation : vérifier que tous les champs sont présents
  if (!user_name || !user_email || !message) {
    return res.status(400).json({
      success: false,
      message: 'Tous les champs sont requis'
    });
  }

  try {
    // Configuration des options de l'email à envoyer
    const mailOptions = {
      from: 'matchamegnatikevin894@gmail.com', // Expéditeur (votre email Gmail)
      to: 'matchamegnatikevin894@gmail.com', // Destinataire (votre email pour recevoir les messages)
      subject: `Nouveau message depuis le portfolio - ${user_name}`, // Sujet de l'email
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #e50914;">Nouveau message depuis votre portfolio</h2>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px;">
            <p><strong>De :</strong> ${user_name}</p>
            <p><strong>Email :</strong> ${user_email}</p>
            <p><strong>Message :</strong></p>
            <div style="background: white; padding: 15px; border-radius: 5px; border-left: 4px solid #e50914;">
              ${message.replace(/\n/g, '<br>')}
            </div>
          </div>
          <p style="color: #666; font-size: 12px; margin-top: 20px;">
            Cet email a été envoyé automatiquement depuis votre portfolio.
          </p>
        </div>
      `,
      replyTo: user_email // Permet de répondre directement à l'expéditeur
    };

    // Envoyer l'email via Gmail SMTP
    await transporter.sendMail(mailOptions);

    // Répondre avec un message de succès
    res.json({
      success: true,
      message: 'Email envoyé avec succès !'
    });

  } catch (error) {
    // En cas d'erreur, logger l'erreur et répondre avec un message d'erreur
    console.error('Erreur lors de l\'envoi:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'envoi de l\'email'
    });
  }
});

// Démarrer le serveur Express sur le port spécifié
app.listen(PORT, () => {
  console.log(`Serveur démarré sur le port ${PORT}`);
});