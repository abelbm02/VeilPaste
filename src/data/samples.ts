import type { SamplePayload } from '../types/sanitizer';

export const SAMPLE_PAYLOADS: SamplePayload[] = [
  {
    id: 'api-error-log',
    title: 'API Error & Stack Trace',
    subtitle: 'Node.js auth failure with JWT, IP, email & DB URI',
    content: `[2026-11-28T14:22:09.412Z] ERROR auth-service: Token verification failed
User: maria.garcia@acme-corp.io (phone: +34 612-345-678)
Client IP: 185.220.101.44 -> Upstream: 10.24.8.19
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfOTgyMSIsImVtYWlsIjoibWFyaWEuZ2FyY2lhQGFjbWUtY29ycC5pbyJ9.dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk
DB_URL=postgres://prod_admin:S3cur3P@ssw0rd!99@db.internal.acme:5432/billing
Callback: https://hooks.acme-corp.io/cb?token=wh_9f8a7b6c5d4e3f2a1b0c
Retry initiated for maria.garcia@acme-corp.io from 185.220.101.44`,
  },
  {
    id: 'webhook-json',
    title: 'Payment Webhook JSON',
    subtitle: 'Stripe-style payload with customer PII & API keys',
    content: `{
  "event": "invoice.payment_failed",
  "api_key": "sk_live_DEMO_VEILPASTE_SAMPLE_NOT_REAL",
  "customer": {
    "name": "Alex Rivera",
    "email": "alex.rivera@fintech-client.com",
    "phone": "+1 (415) 555-0192",
    "iban": "ES9121000418450200051332",
    "ip_address": "93.184.216.34"
  },
  "payment_method": {
    "card_number": "4532 0151 1283 0366",
    "exp": "09/28"
  },
  "notify": "alex.rivera@fintech-client.com"
}`,
  },
  {
    id: 'env-config',
    title: '.env Config Snippet',
    subtitle: 'Environment variables with cloud & AI secrets',
    content: `# Production Environment
APP_ENV=production
PORT=8080
ADMIN_EMAIL=devops@cloudscale.dev

AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
GITHUB_TOKEN=ghp_1234567890abcdefghijklmnopqrstuvwx
OPENAI_API_KEY=sk-proj-abc123def456ghi789jkl012mno345pqr678
SLACK_BOT_TOKEN=xoxb-DEMO000000000-VEILPASTE0000000-SampleTokenNotReal0000`,
  },
];

