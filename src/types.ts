
export enum ThreatLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface DomainCheck {
  domain: string;
  reputation: string;
  isRegisteredRecently: boolean;
  isKnownPhishing: boolean;
  score: number; // 0-100
}

export interface AnalysisResponse {
  threatLevel: ThreatLevel;
  summary: string;
  detectedPatterns: string[];
  explanation: string;
  redFlags: {
    type: 'psychological' | 'technical' | 'visual';
    description: string;
    severity: ThreatLevel;
  }[];
  domainAnalysis?: DomainCheck[];
  recommendation: string;
}
