import { ENV } from "./env";
import { TRPCError } from "@trpc/server";

export type EmailPayload = {
  to: string;
  subject: string;
  htmlContent: string;
};

/**
 * Sends an email to a patient with appointment confirmation and login credentials
 */
export async function sendPatientEmail(payload: EmailPayload): Promise<boolean> {
  if (!payload.to || !payload.subject || !payload.htmlContent) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "Email payload is incomplete",
    });
  }

  if (!ENV.forgeApiUrl || !ENV.forgeApiKey) {
    console.warn("[Email] Notification service not configured");
    return false;
  }

  try {
    const endpoint = new URL(
      "webdevtoken.v1.WebDevService/SendEmail",
      ENV.forgeApiUrl.endsWith("/") ? ENV.forgeApiUrl : `${ENV.forgeApiUrl}/`
    ).toString();

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        accept: "application/json",
        authorization: `Bearer ${ENV.forgeApiKey}`,
        "content-type": "application/json",
        "connect-protocol-version": "1",
      },
      body: JSON.stringify({
        to: payload.to,
        subject: payload.subject,
        htmlContent: payload.htmlContent,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.warn(
        `[Email] Failed to send email (${response.status} ${response.statusText})${
          detail ? `: ${detail}` : ""
        }`
      );
      return false;
    }

    return true;
  } catch (error) {
    console.warn("[Email] Error sending email:", error);
    return false;
  }
}

/**
 * Generate HTML email template for appointment confirmation
 */
export function generateAppointmentEmailTemplate(data: {
  patientName: string;
  email: string;
  password: string;
  appointmentDate: string;
  appointmentTime: string;
  doctorName: string;
  meetingLink: string;
}): string {
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Confirmação de Consulta</title>
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      color: #333;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background-color: #ffffff;
      padding: 40px;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
    .header {
      text-align: center;
      margin-bottom: 30px;
      border-bottom: 3px solid #0066cc;
      padding-bottom: 20px;
    }
    .header h1 {
      color: #0066cc;
      font-size: 28px;
      margin: 0;
    }
    .content {
      margin: 20px 0;
    }
    .section {
      margin: 25px 0;
      padding: 20px;
      background-color: #f9f9f9;
      border-left: 4px solid #0066cc;
      border-radius: 4px;
    }
    .section h2 {
      color: #0066cc;
      font-size: 18px;
      margin-top: 0;
      margin-bottom: 15px;
    }
    .credentials {
      background-color: #e8f4ff;
      padding: 15px;
      border-radius: 4px;
      margin: 10px 0;
      font-family: 'Courier New', monospace;
    }
    .credentials-label {
      font-size: 12px;
      color: #666;
      text-transform: uppercase;
      font-weight: bold;
      margin-bottom: 5px;
    }
    .credentials-value {
      font-size: 16px;
      color: #0066cc;
      word-break: break-all;
    }
    .appointment-detail {
      display: flex;
      align-items: center;
      margin: 12px 0;
      font-size: 16px;
    }
    .appointment-detail strong {
      color: #0066cc;
      margin-right: 10px;
      min-width: 80px;
    }
    .button {
      display: inline-block;
      background-color: #0066cc;
      color: #ffffff;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 4px;
      margin: 15px 0;
      font-weight: bold;
    }
    .button:hover {
      background-color: #0052a3;
    }
    .warning {
      background-color: #fff3cd;
      border-left: 4px solid #ffc107;
      padding: 15px;
      border-radius: 4px;
      margin: 20px 0;
      font-size: 14px;
      color: #856404;
    }
    .footer {
      text-align: center;
      margin-top: 30px;
      padding-top: 20px;
      border-top: 1px solid #ddd;
      font-size: 12px;
      color: #666;
    }
    .success-badge {
      display: inline-block;
      background-color: #28a745;
      color: white;
      padding: 8px 16px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: bold;
      margin-bottom: 15px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="success-badge">✓ Consulta Confirmada</div>
      <h1>Sua Consulta foi Agendada!</h1>
      <p style="margin: 10px 0 0 0; color: #666;">Olá, ${data.patientName}!</p>
    </div>

    <div class="content">
      <p>Sua consulta com <strong>${data.doctorName}</strong> foi confirmada com sucesso. Abaixo estão os detalhes e suas credenciais de acesso.</p>

      <div class="section">
        <h2>📅 Detalhes da Consulta</h2>
        <div class="appointment-detail">
          <strong>Data:</strong>
          <span>${data.appointmentDate}</span>
        </div>
        <div class="appointment-detail">
          <strong>Horário:</strong>
          <span>${data.appointmentTime}</span>
        </div>
      </div>

      <div class="section">
        <h2>🔐 Suas Credenciais de Acesso</h2>
        <p style="margin: 0 0 15px 0; color: #666;">Use estas informações para acessar sua página de consultas e arquivos:</p>
        
        <div class="credentials">
          <div class="credentials-label">Email</div>
          <div class="credentials-value">${data.email}</div>
        </div>
        
        <div class="credentials">
          <div class="credentials-label">Senha Temporária</div>
          <div class="credentials-value">${data.password}</div>
        </div>
      </div>

      <div style="text-align: center; margin: 30px 0;">
        <a href="${data.meetingLink}" class="button">Acessar Minha Conta</a>
      </div>

      <div class="warning">
        <strong>⚠️ Importante:</strong> Guarde suas credenciais em local seguro. Você poderá alterar sua senha após o primeiro acesso. Não compartilhe suas credenciais com ninguém.
      </div>

      <div class="section">
        <h2>💡 Dicas para a Consulta</h2>
        <ul style="margin: 10px 0; padding-left: 20px;">
          <li>Certifique-se de ter uma conexão estável de internet</li>
          <li>Escolha um local tranquilo e bem iluminado</li>
          <li>Tenha seus documentos médicos à mão se necessário</li>
          <li>Acesse alguns minutos antes do horário agendado</li>
        </ul>
      </div>
    </div>

    <div class="footer">
      <p>Este é um email automático. Não responda diretamente. Em caso de dúvidas, entre em contato através do WhatsApp.</p>
      <p>&copy; ${new Date().getFullYear()} Dr. ${data.doctorName}. Todos os direitos reservados.</p>
    </div>
  </div>
</body>
</html>
  `;
}


/**
 * Generate WhatsApp message template for appointment confirmation
 */
export function generateWhatsAppMessage(data: {
  patientName: string;
  email: string;
  password: string;
  appointmentDate: string;
  appointmentTime: string;
  doctorName: string;
  meetingLink: string;
}): string {
  return `🩺 *Consulta Confirmada - Dr. ${data.doctorName}*

Olá, ${data.patientName}!

Sua consulta foi agendada com sucesso:

📅 *Data:* ${data.appointmentDate}
🕐 *Horário:* ${data.appointmentTime}

🔐 *Suas Credenciais de Acesso:*
📧 Email: ${data.email}
🔑 Senha Temporária: ${data.password}

Use estas credenciais para acessar sua página de consultas e arquivos médicos.

🎥 *Link da Videochamada:*
${data.meetingLink}

⚠️ *Importante:*
• Guarde suas credenciais em local seguro
• Você pode alterar sua senha após o primeiro acesso
• Acesse alguns minutos antes do horário agendado
• Certifique-se de ter uma conexão estável de internet

Nos vemos na consulta! 👋`;
}
