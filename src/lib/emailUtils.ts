/**
 * Desktop mail utility
 * Opens the user's default email client using mailto:
 * NOTE:
 * - Cannot automatically attach files.
 * - Cannot force Outlook specifically.
 * - Opens whichever mail application is registered as default.
 */

export interface DesktopEmailOptions {
  recipientEmail: string[];
  subject: string;
  body: string;
  attachExcel?: boolean;
  excelFileName?: string;
}

export function openDesktopMailClient(options: DesktopEmailOptions): void {
  const validEmails = validateRecipientEmails(options.recipientEmail);

  if (!validEmails.length) {
    throw new Error("No valid recipient email found.");
  }

  const recipients = validEmails.join(",");

  const mailtoUrl =
    `mailto:${recipients}` +
    `?subject=${encodeURIComponent(options.subject)}` +
    `&body=${encodeURIComponent(options.body)}`;

  try {
    window.location.href = mailtoUrl;

    if (options.excelFileName) {
      setTimeout(() => {
        alert(
          [
            "Your email client should now be opening.",
            "",
            `Please attach the generated Excel file:`,
            options.excelFileName,
            "",
            "The browser cannot automatically attach files to Outlook or other mail clients.",
          ].join("\n"),
        );
      }, 1000);
    }
  } catch (error) {
    console.error("Failed to open mail client", error);

    const useGmail = confirm(
      "Unable to open your desktop mail application.\n\nWould you like to open Gmail Compose instead?",
    );

    if (useGmail) {
      openGmailCompose(validEmails, options.subject, options.body);
    }
  }
}

export function openGmailCompose(
  recipients: string[],
  subject: string,
  body: string,
): void {
  const gmailUrl =
    `https://mail.google.com/mail/?view=cm&fs=1` +
    `&to=${encodeURIComponent(recipients.join(","))}` +
    `&su=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;

  window.open(gmailUrl, "_blank");
}

export function validateRecipientEmails(emails: string[]): string[] {
  return emails.filter(isValidEmail);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function formatReportBody(
  data: any[],
  reportTitle: string = "Report",
): string {
  if (!Array.isArray(data) || data.length === 0) {
    return `${reportTitle}\n\nNo data available.`;
  }

  const lines: string[] = [
    `${reportTitle}`,
    "",
    `Generated: ${new Date().toLocaleString()}`,
    `Total Records: ${data.length}`,
    "",
    "Report preview:",
  ];

  const previewCount = Math.min(3, data.length);
  for (let i = 0; i < previewCount; i += 1) {
    const record = data[i];
    lines.push(`\nRecord ${i + 1}:`);
    if (record && typeof record === "object") {
      Object.entries(record).forEach(([key, value]) => {
        const displayValue =
          typeof value === "object" ? JSON.stringify(value) : String(value);
        lines.push(`  ${key}: ${displayValue}`);
      });
    } else {
      lines.push(`  ${String(record)}`);
    }
  }

  if (data.length > previewCount) {
    lines.push("", `... and ${data.length - previewCount} more records.`);
  }

  lines.push(
    "",
    "Please attach the generated Excel file for full report details.",
  );

  return lines.join("\n");
}
