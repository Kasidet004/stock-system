import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import nodemailer, { type Transporter } from 'nodemailer';

export interface EmailAttachment {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  attachments?: EmailAttachment[];
}

export interface SendEmailResult {
  success: boolean;
  messageId?: string;
  savedFilePath?: string;
  error?: string;
}

export interface EmailSenderConfig {
  transport?: 'file' | 'smtp';
  emlDir?: string;
  from?: string;
  smtp?: {
    host: string;
    port: number;
    secure?: boolean;
    user?: string | undefined;
    pass?: string | undefined;
  };
}

export class EmailSender {
  private readonly config: EmailSenderConfig;
  private transporter: Transporter | null = null;

  constructor(config?: EmailSenderConfig) {
    const defaultSmtp: EmailSenderConfig['smtp'] = {
      host: process.env.SMTP_HOST ?? 'localhost',
      port: Number(process.env.SMTP_PORT ?? '1025'),
      secure: process.env.SMTP_SECURE === 'true',
    };
    if (process.env.SMTP_USER) {
      defaultSmtp.user = process.env.SMTP_USER;
    }
    if (process.env.SMTP_PASS) {
      defaultSmtp.pass = process.env.SMTP_PASS;
    }

    this.config = {
      transport: config?.transport ?? (process.env.SMTP_HOST ? 'smtp' : 'file'),
      emlDir: config?.emlDir ?? process.env.EMAIL_EML_DIR ?? resolve(process.cwd(), 'tmp/emails'),
      from: config?.from ?? process.env.EMAIL_FROM ?? 'noreply@stock-system.local',
      smtp: config?.smtp ?? defaultSmtp,
    };
  }

  private getTransporter(): Transporter {
    if (this.transporter) {
      return this.transporter;
    }

    if (this.config.transport === 'smtp') {
      this.transporter = nodemailer.createTransport({
        host: this.config.smtp?.host,
        port: this.config.smtp?.port,
        secure: this.config.smtp?.secure ?? false,
        auth: this.config.smtp?.user ? {
          user: this.config.smtp.user,
          pass: this.config.smtp.pass ?? '',
        } : undefined,
      });
    } else {
      // Stream transport for writing .eml files locally
      this.transporter = nodemailer.createTransport({
        streamTransport: true,
        buffer: true,
        newline: 'windows',
      });
    }

    return this.transporter;
  }

  async sendMail(options: SendEmailOptions): Promise<SendEmailResult> {
    try {
      const transporter = this.getTransporter();
      const mailOptions = {
        from: this.config.from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
        attachments: options.attachments?.map((att) => ({
          filename: att.filename,
          content: att.content,
          contentType: att.contentType,
        })),
      };

      const info = await transporter.sendMail(mailOptions);

      if (this.config.transport === 'file' && info.message) {
        const emlDir = this.config.emlDir!;
        mkdirSync(emlDir, { recursive: true });

        const safeRecipient = options.to.replace(/[^a-zA-Z0-9@._-]/g, '_');
        const filename = `${Date.now()}-${safeRecipient}.eml`;
        const filePath = resolve(emlDir, filename);

        writeFileSync(filePath, info.message as Buffer);

        return {
          success: true,
          messageId: info.messageId,
          savedFilePath: filePath,
        };
      }

      return {
        success: true,
        messageId: info.messageId,
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        error: errorMessage,
      };
    }
  }
}
