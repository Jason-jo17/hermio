// lib/compliance/rule-engine.ts
// Jurisdiction-aware rule loader

export type Jurisdiction = 'US' | 'India' | 'EU';

export interface ComplianceRule {
  id: string;
  name: string;
  check: (data: any) => Promise<{ passed: boolean; message?: string; severity?: 'warn' | 'block' }>;
}

export class RuleEngine {
  private rules: Map<Jurisdiction, ComplianceRule[]> = new Map();

  constructor() {
    this.loadRules();
  }

  private loadRules() {
    // US Rules (SEC/FINRA)
    this.rules.set('US', [
      {
        id: 'SEC-IA-MARKETING',
        name: 'SEC IA Marketing Rule',
        check: async (data) => {
          if (data.containsTestimonials) {
            return { passed: false, message: 'Testimonials require specific disclosures under SEC IA Marketing Rule', severity: 'warn' };
          }
          return { passed: true };
        }
      }
    ]);

    // India Rules (SEBI)
    this.rules.set('India', [
      {
        id: 'SEBI-RA-REGS',
        name: 'SEBI Research Analyst Regulations',
        check: async (data) => {
          if (!data.registrationNumber) {
            return { passed: false, message: 'SEBI Registration Number must be disclosed in research reports', severity: 'block' };
          }
          return { passed: true };
        }
      }
    ]);

    // EU Rules (MiFID II)
    this.rules.set('EU', [
      {
        id: 'MIFID-II-UNBUNDLING',
        name: 'MiFID II Research Unbundling',
        check: async (data) => {
          return { passed: true };
        }
      }
    ]);
  }

  async runChecks(jurisdiction: Jurisdiction, data: any) {
    const activeRules = this.rules.get(jurisdiction) || [];
    const results = await Promise.all(activeRules.map(rule => rule.check(data)));
    
    return {
      passed: results.every(r => r.passed || r.severity === 'warn'),
      blocked: results.some(r => !r.passed && r.severity === 'block'),
      warnings: results.filter(r => !r.passed && r.severity === 'warn').map(r => r.message),
      errors: results.filter(r => !r.passed && r.severity === 'block').map(r => r.message)
    };
  }
}

export const ruleEngine = new RuleEngine();
