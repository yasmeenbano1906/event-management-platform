import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASSWORD,
    },
});

export async function sendRegistrationConfirmation(data: {
    name: string;
    email: string;
    eventName: string;
    eventDate: string;
    registrationCode: string;
    ticketCategory: string;
}) {
    if (
        !process.env.SMTP_HOST ||
        !process.env.SMTP_USER ||
        !process.env.SMTP_PASSWORD ||
        !process.env.SMTP_FROM
    ) {
        throw new Error("SMTP configuration is incomplete.");
    }

    await transporter.sendMail({
        from: process.env.SMTP_FROM,
        to: data.email,
        subject: `Registration Confirmed - ${data.eventName}`,
        text: `
Hello ${data.name},

Your registration has been confirmed!

Event: ${data.eventName}
Date: ${data.eventDate}
Registration ID: ${data.registrationCode}
Ticket Category: ${data.ticketCategory}

Thank you for registering with EventFlow.
`,
        html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;padding:24px;color:#222">
        <h2 style="color:#16a34a">Registration Confirmed!</h2>
        <p>Hello ${escapeHtml(data.name)},</p>
        <p>Your registration has been successfully confirmed.</p>
        <div style="background:#f5f5f5;padding:18px;border-radius:8px">
          <p><strong>Event:</strong> ${escapeHtml(data.eventName)}</p>
          <p><strong>Date:</strong> ${escapeHtml(data.eventDate)}</p>
          <p><strong>Registration ID:</strong> ${escapeHtml(data.registrationCode)}</p>
          <p><strong>Ticket:</strong> ${escapeHtml(data.ticketCategory)}</p>
        </div>
        <p>Thank you for registering with EventFlow.</p>
      </div>
    `,
    });
}

function escapeHtml(value: string) {
    return value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;",
        };

        return entities[character];
    });
}