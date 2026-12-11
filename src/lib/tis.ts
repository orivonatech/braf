export function calculateTIS(potential: number, skill: number, consistency: number, marketValue: number): number {
  return (potential * 25 + skill * 30 + consistency * 20 + marketValue * 25) / 100;
}

export function getTier(tis: number): { label: string; color: string; colorClass: string } {
  if (tis >= 80) return { label: 'High Talent', color: '#F59E0B', colorClass: 'text-accent' };
  if (tis >= 60) return { label: 'Emerging Talent', color: '#2563EB', colorClass: 'text-secondary' };
  if (tis >= 40) return { label: 'Raw Talent', color: '#22C55E', colorClass: 'text-green-500' };
  return { label: 'Undiscovered', color: '#94A3B8', colorClass: 'text-muted-foreground' };
}

export function getMotivation(tier: string): string {
  switch (tier) {
    case 'High Talent': return "Outstanding! You're ready for advanced opportunities and deployment.";
    case 'Emerging Talent': return "Great potential! With focused development, you'll reach the top tier soon.";
    case 'Raw Talent': return "You have a solid foundation. Consistent practice will unlock your full potential.";
    default: return "Every expert was once a beginner. Start your journey with BRAF today!";
  }
}
