import type { CategorizationRule } from '../lib/engine/types';

export const DEFAULT_CATEGORIZATION_RULES: CategorizationRule[] = [
  { id: 'rule-stripe-fee', pattern: 'processing fee', category: 'Merchant Processing Fees', matchType: 'contains' },
  { id: 'rule-saas-rev', pattern: 'subscription|pro plan|enterprise|annual license|plan', category: 'SaaS Subscription Revenue', matchType: 'regex' },
  { id: 'rule-client-inv', pattern: 'invoice|retainer|consulting|milestone', category: 'Client Services Revenue', matchType: 'regex' },
  { id: 'rule-cloud', pattern: 'aws|amazon web services|cloudflare|vercel|digitalocean|heroku', category: 'Cloud Hosting & Infrastructure', matchType: 'regex' },
  { id: 'rule-software', pattern: 'figma|notion|linear|slack|github|openai|anthropic|adobe', category: 'Software & Subscriptions', matchType: 'regex' },
  { id: 'rule-travel', pattern: 'uber|lyft|delta|united|airbnb|lufthansa|eurostar', category: 'Travel & Transit', matchType: 'regex' },
  { id: 'rule-payroll', pattern: 'gusto|deel|rippling|contractor|payroll', category: 'Payroll & Contractors', matchType: 'regex' },
  { id: 'rule-refund', pattern: 'refund|chargeback', category: 'Refunds & Allowances', matchType: 'regex' },
];
