<?php

namespace App\Services;

use App\Core\BrevoClient;
use App\Core\SiteConfig;

class EmailService
{
    // Copies de SiteConfig : une constante de classe ne peut pas être insérée directement dans un texte entre guillemets
    private string $siteName = SiteConfig::NAME;
    private string $tagline = SiteConfig::TAGLINE;
    private string $contactEmail = SiteConfig::CONTACT_EMAIL;
    private string $primaryColor = SiteConfig::COLOR_PRIMARY;

    public function __construct(
        private BrevoClient $brevo = new BrevoClient()
    ) {}

    /**
     * Envoie un e-mail via Brevo. L'expéditeur vient du .env (et non du code) : le jour où le site aura un domaine
     * authentifié, il suffira de changer MAIL_FROM_EMAIL sur le serveur.
     *
     * @throws \RuntimeException Si l'expéditeur n'est pas configuré ou si Brevo refuse l'envoi
     */
    private function send(string $toEmail, string $subject, string $html): void
    {
        $fromEmail = $_ENV['MAIL_FROM_EMAIL'] ?? '';
        if ($fromEmail === '') {
            throw new \RuntimeException("MAIL_FROM_EMAIL n'est pas configurée.");
        }

        $payload = [
            'sender'      => ['name' => $_ENV['MAIL_FROM_NAME'] ?? SiteConfig::NAME, 'email' => $fromEmail],
            'to'          => [['email' => $toEmail]],
            'replyTo'     => ['email' => $_ENV['MAIL_REPLY_TO'] ?? $fromEmail],
            'subject'     => $subject,
            'htmlContent' => $html,
        ];

        // Étiquette du site : sépare les statistiques dans Brevo quand le compte sert à plusieurs sites
        if (!empty($_ENV['MAIL_TAG'])) {
            $payload['tags'] = [$_ENV['MAIL_TAG']];
        }

        $this->brevo->send($payload);
    }

    /**
     * Envoie un email de confirmation de commande au client.
     * L'échec d'envoi ne bloque PAS la création de la commande —
     * la commande existe déjà en base à ce stade.
     */
    public function sendOrderConfirmation(
        string $toEmail,
        string $firstName,
        string $orderReference,
        array  $cartItems,
        float  $total,
        float  $shippingCost
    ): bool {
        try {
            $html = $this->buildOrderEmail(
                $firstName,
                $orderReference,
                $cartItems,
                $total,
                $shippingCost
            );

            $this->send($toEmail, "Confirmation de commande {$orderReference} — {$this->siteName}", $html);

            return true;
        } catch (\Exception $e) {
            // On logue l'erreur mais on ne la propage pas —
            // la commande est déjà créée, l'email est secondaire.
            error_log("EMAIL ERROR [{$orderReference}]: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Envoie un email contenant un lien de réinitialisation de mot de passe.
     */
    public function sendPasswordResetLink(string $toEmail, string $firstName, string $resetUrl): bool
    {
        try {
            $html = $this->buildPasswordResetEmail($firstName, $resetUrl);

            $this->send($toEmail, "Réinitialisation de votre mot de passe — {$this->siteName}", $html);

            return true;
        } catch (\Exception $e) {
            error_log("EMAIL ERROR [password_reset]: " . $e->getMessage());
            return false;
        }
    }

    /**
     * Envoie un email contenant un lien de vérification d'adresse email.
     */
    public function sendVerificationEmail(string $toEmail, string $firstName, string $verifyUrl): bool
    {
        try {
            $html = $this->buildVerificationEmail($firstName, $verifyUrl);

            $this->send($toEmail, "Confirmez votre adresse email — {$this->siteName}", $html);

            return true;
        } catch (\Exception $e) {
            error_log("EMAIL ERROR [email_verification]: " . $e->getMessage());
            return false;
        }
    }



    /**
     * Construit le HTML de l'email de confirmation.
     * Template simple mais professionnel, aux couleurs du site.
     */
    private function buildOrderEmail(
        string $firstName,
        string $orderReference,
        array  $cartItems,
        float  $total,
        float  $shippingCost
    ): string {
        $safeFirstName = htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8');

        $itemsRows = '';
        foreach ($cartItems as $item) {
            $safeItemName = htmlspecialchars($item['name'], ENT_QUOTES, 'UTF-8');
            $lineTotal = number_format($item['line_total'], 2, ',', ' ');
            $unitPrice = number_format($item['unit_price'], 2, ',', ' ');
            $itemsRows .= "
                <tr>
                    <td style='padding: 12px; border-bottom: 1px solid #eee;'>
                        {$safeItemName}
                    </td>
                    <td style='padding: 12px; border-bottom: 1px solid #eee; text-align: center;'>
                        {$item['quantity']}
                    </td>
                    <td style='padding: 12px; border-bottom: 1px solid #eee; text-align: right;'>
                        {$unitPrice} €
                    </td>
                    <td style='padding: 12px; border-bottom: 1px solid #eee; text-align: right;'>
                        <strong>{$lineTotal} €</strong>
                    </td>
                </tr>
            ";
        }

        $totalFormatted    = number_format($total, 2, ',', ' ');
        $shippingFormatted = $shippingCost > 0
            ? number_format($shippingCost, 2, ',', ' ') . ' €'
            : 'Gratuite';
        $year              = date('Y');
        $grandTotal        = number_format($total + $shippingCost, 2, ',', ' ');

        return "
        <!DOCTYPE html>
        <html lang='fr'>
        <head>
            <meta charset='UTF-8'>
            <meta name='viewport' content='width=device-width, initial-scale=1.0'>
        </head>
        <body style='margin: 0; padding: 0; background-color: #f5f5f0; font-family: Arial, sans-serif;'>

            <div style='max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);'>

                <!-- En-tête -->
                <div style='background-color: {$this->primaryColor}; padding: 32px; text-align: center;'>
                    <h1 style='color: white; margin: 0; font-size: 24px;'>{$this->siteName}</h1>
                    <p style='color: #a8d5b5; margin: 8px 0 0; font-size: 14px;'>{$this->tagline}</p>
                </div>

                <!-- Corps -->
                <div style='padding: 32px;'>
                    <h2 style='color: #1a2e1a; margin-top: 0;'>
                        Merci pour votre commande, {$safeFirstName} ! 🌱
                    </h2>

                    <p style='color: #555; line-height: 1.6;'>
                        Votre commande <strong>{$orderReference}</strong> a bien été reçue et votre paiement a été confirmé.
                        Nous préparons votre colis avec soin.
                    </p>

                    <!-- Tableau des articles -->
                    <table style='width: 100%; border-collapse: collapse; margin: 24px 0;'>
                        <thead>
                            <tr style='background-color: #EDF0E2;'>
                                <th style='padding: 12px; text-align: left; color: {$this->primaryColor}; font-size: 13px;'>Article</th>
                                <th style='padding: 12px; text-align: center; color: {$this->primaryColor}; font-size: 13px;'>Qté</th>
                                <th style='padding: 12px; text-align: right; color: {$this->primaryColor}; font-size: 13px;'>Prix unitaire</th>
                                <th style='padding: 12px; text-align: right; color: {$this->primaryColor}; font-size: 13px;'>Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {$itemsRows}
                        </tbody>
                    </table>

                    <!-- Récapitulatif des totaux -->
                    <!-- Tableau plutôt que des div en flex : Outlook (bureau) ignore display:flex
                         et collerait le libellé au montant sans le moindre espace. Le padding et le
                         fond restent sur le div englobant : Outlook ne les applique pas de façon
                         fiable directement sur une balise <table>. -->
                    <div style='background: #f9f9f6; border-radius: 8px; padding: 16px; margin-top: 16px;'>
                        <table style='width: 100%; border-collapse: collapse;'>
                            <tr style='color: #555;'>
                                <td style='padding-bottom: 8px;'>Sous-total TTC</td>
                                <td style='padding-bottom: 8px; text-align: right;'>{$totalFormatted} €</td>
                            </tr>
                            <tr style='color: #555;'>
                                <td style='padding-bottom: 12px;'>Livraison (Colissimo)</td>
                                <td style='padding-bottom: 12px; text-align: right;'>{$shippingFormatted}</td>
                            </tr>
                            <tr style='font-size: 18px; font-weight: bold; color: {$this->primaryColor}; border-top: 2px solid {$this->primaryColor};'>
                                <td style='padding-top: 12px;'>Total payé</td>
                                <td style='padding-top: 12px; text-align: right;'>{$grandTotal} €</td>
                            </tr>
                        </table>
                    </div>

                    <p style='color: #555; line-height: 1.6; margin-top: 24px;'>
                        Vous recevrez un email dès que votre colis sera expédié.
                        Pour toute question, contactez-nous à
                        <a href='mailto:{$this->contactEmail}' style='color: {$this->primaryColor};'>{$this->contactEmail}</a>.
                    </p>
                </div>

                <!-- Pied de page -->
                <div style='background-color: #EDF0E2; padding: 20px; text-align: center;'>
                    <p style='color: #666; font-size: 12px; margin: 0;'>
                        © {$year} {$this->siteName} — Tous droits réservés
                    </p>
                    <p style='color: #888; font-size: 11px; margin: 8px 0 0;'>
                        Référence commande : {$orderReference}
                    </p>
                </div>

            </div>

        </body>
        </html>
        ";
    }

    /**
     * Bouton d'appel à l'action « à toute épreuve » pour les clients de messagerie.
     *
     * Un simple <a> avec du padding se découpe en morceaux dès que son texte passe sur deux lignes
     * (écran étroit) : le fond vert est alors cassé et le texte déborde. Ici, le fond et l'arrondi sont portés par une
     * cellule de tableau, et le lien est un bloc en ligne qui garde sa forme même lorsque le texte se replie.
     * Le tableau reste utilisable dans Outlook (bureau), qui ignore une bonne partie du CSS moderne.
     */
    private function buildButton(string $url, string $label): string
    {
        $safeUrl   = htmlspecialchars($url, ENT_QUOTES, 'UTF-8');
        $safeLabel = htmlspecialchars($label, ENT_QUOTES, 'UTF-8');

        return "
                <table role='presentation' cellspacing='0' cellpadding='0' border='0' align='center' style='margin: 32px auto; max-width: 100%;'>
                    <tr>
                        <td align='center' bgcolor='{$this->primaryColor}' style='background-color: {$this->primaryColor}; border-radius: 999px;'>
                            <a href='{$safeUrl}' target='_blank' style='display: inline-block; padding: 14px 24px; font-family: Arial, sans-serif; font-size: 16px; line-height: 20px; font-weight: bold; color: #ffffff; text-decoration: none; text-align: center; border-radius: 999px;'>{$safeLabel}</a>
                        </td>
                    </tr>
                </table>";
    }

    /**
     * Lien en texte sous le bouton : certains clients de messagerie bloquent ou déforment les boutons.
     * word-break évite qu'une longue adresse (avec son jeton) ne déborde de l'écran sur mobile.
     */
    private function buildFallbackLink(string $url): string
    {
        $safeUrl = htmlspecialchars($url, ENT_QUOTES, 'UTF-8');

        return "
                <p style='color: #888; font-size: 12px; line-height: 1.6; margin: 0 0 16px; text-align: center;'>
                    Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br>
                    <a href='{$safeUrl}' target='_blank' style='color: {$this->primaryColor}; word-break: break-all;'>{$safeUrl}</a>
                </p>";
    }

    /**
     * Construit le HTML de l'email de réinitialisation de mot de passe.
     */
    private function buildPasswordResetEmail(string $firstName, string $resetUrl): string
    {
        $safeFirstName = htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8');

        return "
    <!DOCTYPE html>
    <html lang='fr'>
    <head>
        <meta charset='UTF-8'>
    </head>
    <body style='margin: 0; padding: 0; background-color: #f5f5f0; font-family: Arial, sans-serif;'>
        <div style='max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);'>
            <div style='background-color: {$this->primaryColor}; padding: 32px; text-align: center;'>
                <h1 style='color: white; margin: 0; font-size: 24px;'>{$this->siteName}</h1>
            </div>
            <div style='padding: 32px;'>
                <h2 style='color: #1a2e1a; margin-top: 0;'>Bonjour {$safeFirstName},</h2>
                <p style='color: #555; line-height: 1.6;'>
                    Une réinitialisation de votre mot de passe a été demandée.
                    Cliquez sur le bouton ci-dessous pour en choisir un nouveau. Ce lien est valable 1 heure.
                </p>
                {$this->buildButton($resetUrl, 'Choisir un nouveau mot de passe')}
                {$this->buildFallbackLink($resetUrl)}
                <p style='color: #888; font-size: 12px; line-height: 1.6;'>
                    Si vous n'êtes pas à l'origine de cette demande, ignorez cet email —
                    votre mot de passe actuel restera inchangé.
                </p>
            </div>
        </div>
    </body>
    </html>
    ";
    }

    /**
     * Construit le HTML de l'email de vérification d'adresse.
     */
    private function buildVerificationEmail(string $firstName, string $verifyUrl): string
    {
        $safeFirstName = htmlspecialchars($firstName, ENT_QUOTES, 'UTF-8');

        return "
    <!DOCTYPE html>
    <html lang='fr'>
    <head>
        <meta charset='UTF-8'>
    </head>
    <body style='margin: 0; padding: 0; background-color: #f5f5f0; font-family: Arial, sans-serif;'>
        <div style='max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);'>
            <div style='background-color: {$this->primaryColor}; padding: 32px; text-align: center;'>
                <h1 style='color: white; margin: 0; font-size: 24px;'>{$this->siteName}</h1>
            </div>
            <div style='padding: 32px;'>
                <h2 style='color: #1a2e1a; margin-top: 0;'>Bienvenue {$safeFirstName} ! 🌱</h2>
                <p style='color: #555; line-height: 1.6;'>
                    Merci de votre inscription. Cliquez sur le bouton ci-dessous pour confirmer
                    votre adresse email et activer votre compte. Ce lien est valable 24 heures.
                </p>
                {$this->buildButton($verifyUrl, 'Confirmer mon adresse email')}
                {$this->buildFallbackLink($verifyUrl)}
                <p style='color: #888; font-size: 12px; line-height: 1.6;'>
                    Si vous n'êtes pas à l'origine de cette inscription, vous pouvez ignorer cet email.
                </p>
            </div>
        </div>
    </body>
    </html>
    ";
    }

    // ------------------------------------------------------------------------------------------------------------------
    // E-mails de sécurité : préviennent le propriétaire d'un compte quand quelque chose le concerne
    // ------------------------------------------------------------------------------------------------------------------

    /**
     * « Un compte existe déjà » : envoyé quand quelqu'un tente de s'inscrire avec l'adresse d'un compte existant.
     * Le formulaire répond la même chose dans tous les cas (voir AuthService::register) : c'est cet e-mail qui informe le propriétaire.
     */
    public function sendAccountAlreadyExistsEmail(string $toEmail, string $firstName, string $loginUrl, string $resetUrl): bool
    {
        $body = "
                <p style='color: #555; line-height: 1.6;'>
                    Quelqu'un vient de demander la création d'un compte avec cette adresse, mais elle est déjà associée à un compte {$this->siteName}.
                </p>
                <p style='color: #555; line-height: 1.6;'>
                    Si c'est vous, connectez-vous directement. Si vous avez oublié votre mot de passe, vous pouvez en choisir un nouveau.
                </p>
                {$this->buildButton($loginUrl, 'Me connecter')}
                <p style='color: #555; line-height: 1.6; text-align: center;'>
                    <a href='" . htmlspecialchars($resetUrl, ENT_QUOTES, 'UTF-8') . "' target='_blank' style='color: {$this->primaryColor};'>J'ai oublié mon mot de passe</a>
                </p>
                <p style='color: #888; font-size: 12px; line-height: 1.6;'>
                    Si vous n'êtes pas à l'origine de cette demande, ignorez cet email : aucun nouveau compte n'a été créé et votre compte n'a pas été modifié.
                </p>";

        return $this->sendSafely('account_exists', $toEmail, "Vous avez déjà un compte — {$this->siteName}", $this->buildLayout("Bonjour {$this->escape($firstName)},", $body));
    }

    /** Alerte après un changement de mot de passe : permet de réagir si ce n'était pas le titulaire. */
    public function sendPasswordChangedNotice(string $toEmail, string $firstName, string $resetUrl): bool
    {
        $body = "
                <p style='color: #555; line-height: 1.6;'>
                    Le mot de passe de votre compte {$this->siteName} vient d'être modifié. Toutes les sessions ouvertes ont été fermées : vous devrez vous reconnecter.
                </p>
                <p style='color: #555; line-height: 1.6;'>
                    <strong>Ce n'est pas vous ?</strong> Quelqu'un a peut-être accès à votre compte. Choisissez immédiatement un nouveau mot de passe :
                </p>
                {$this->buildButton($resetUrl, 'Sécuriser mon compte')}
                {$this->buildFallbackLink($resetUrl)}";

        return $this->sendSafely('password_changed', $toEmail, "Votre mot de passe a été modifié — {$this->siteName}", $this->buildLayout("Bonjour {$this->escape($firstName)},", $body));
    }

    /** Envoyé à la NOUVELLE adresse : l'adresse du compte ne change qu'après ce clic. */
    public function sendEmailChangeVerification(string $toEmail, string $firstName, string $confirmUrl): bool
    {
        $body = "
                <p style='color: #555; line-height: 1.6;'>
                    Vous avez demandé à utiliser cette adresse pour votre compte {$this->siteName}.
                    Cliquez sur le bouton ci-dessous pour la confirmer. Ce lien est valable 1 heure.
                </p>
                {$this->buildButton($confirmUrl, 'Confirmer cette adresse')}
                {$this->buildFallbackLink($confirmUrl)}
                <p style='color: #888; font-size: 12px; line-height: 1.6;'>
                    Si vous n'êtes pas à l'origine de cette demande, ignorez cet email : l'adresse du compte restera inchangée.
                </p>";

        return $this->sendSafely('email_change_verification', $toEmail, "Confirmez votre nouvelle adresse — {$this->siteName}", $this->buildLayout("Bonjour {$this->escape($firstName)},", $body));
    }

    /** Envoyé à l'ANCIENNE adresse dès la demande : le titulaire est prévenu et peut réagir avant la confirmation. */
    public function sendEmailChangeAlert(string $toEmail, string $firstName, string $maskedNewEmail, string $resetUrl): bool
    {
        $body = "
                <p style='color: #555; line-height: 1.6;'>
                    Une demande de changement d'adresse a été faite pour votre compte {$this->siteName} : la nouvelle adresse serait
                    <strong>" . $this->escape($maskedNewEmail) . "</strong>. Rien ne change tant que cette nouvelle adresse n'est pas confirmée.
                </p>
                <p style='color: #555; line-height: 1.6;'>
                    <strong>Ce n'est pas vous ?</strong> Quelqu'un connaît peut-être votre mot de passe. Choisissez-en un nouveau tout de suite :
                </p>
                {$this->buildButton($resetUrl, 'Sécuriser mon compte')}
                {$this->buildFallbackLink($resetUrl)}";

        return $this->sendSafely('email_change_alert', $toEmail, "Demande de changement d'adresse — {$this->siteName}", $this->buildLayout("Bonjour {$this->escape($firstName)},", $body));
    }

    /** Envoyé à l'ANCIENNE adresse une fois le changement confirmé. */
    public function sendEmailChangedNotice(string $toEmail, string $firstName, string $maskedNewEmail): bool
    {
        $body = "
                <p style='color: #555; line-height: 1.6;'>
                    L'adresse de votre compte {$this->siteName} est maintenant <strong>" . $this->escape($maskedNewEmail) . "</strong>.
                    Les sessions ouvertes ont été fermées : vous devrez vous reconnecter avec la nouvelle adresse.
                </p>
                <p style='color: #888; font-size: 12px; line-height: 1.6;'>
                    Si vous n'êtes pas à l'origine de ce changement, répondez à cet email sans attendre.
                </p>";

        return $this->sendSafely('email_changed', $toEmail, "L'adresse de votre compte a changé — {$this->siteName}", $this->buildLayout("Bonjour {$this->escape($firstName)},", $body));
    }

    /** « camille.dupont@example.com » -> « c***@example.com » : suffisant pour se reconnaître, sans révéler l'adresse à un tiers. */
    public static function maskEmail(string $email): string
    {
        $at = strrpos($email, '@');
        if ($at === false || $at === 0) {
            return '***';
        }

        return mb_substr($email, 0, 1) . '***' . substr($email, $at);
    }

    /** Envoi qui n'interrompt jamais l'opération en cours : un échec d'e-mail est journalisé, pas propagé. */
    private function sendSafely(string $label, string $toEmail, string $subject, string $html): bool
    {
        try {
            $this->send($toEmail, $subject, $html);

            return true;
        } catch (\Exception $e) {
            error_log("EMAIL ERROR [{$label}]: " . $e->getMessage());

            return false;
        }
    }

    private function escape(string $text): string
    {
        return htmlspecialchars($text, ENT_QUOTES, 'UTF-8');
    }

    /** Page d'e-mail commune aux e-mails de sécurité : même en-tête vert et même carte blanche que les e-mails existants. */
    private function buildLayout(string $heading, string $bodyHtml): string
    {
        return "
    <!DOCTYPE html>
    <html lang='fr'>
    <head>
        <meta charset='UTF-8'>
    </head>
    <body style='margin: 0; padding: 0; background-color: #f5f5f0; font-family: Arial, sans-serif;'>
        <div style='max-width: 600px; margin: 40px auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);'>
            <div style='background-color: {$this->primaryColor}; padding: 32px; text-align: center;'>
                <h1 style='color: white; margin: 0; font-size: 24px;'>{$this->siteName}</h1>
            </div>
            <div style='padding: 32px;'>
                <h2 style='color: #1a2e1a; margin-top: 0;'>{$heading}</h2>{$bodyHtml}
            </div>
        </div>
    </body>
    </html>
    ";
    }
}
