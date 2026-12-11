import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';
import { Info, Briefcase, GraduationCap, Users, Rocket, BookOpen, Target } from 'lucide-react';
import { calculateTIS, getTier, getMotivation } from '@/lib/tis';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

const dimensions = [
  { key: 'potential', label: 'Potential', weight: '25%', tooltip: 'How quickly do you learn and generate new ideas?', icon: Rocket },
  { key: 'skill', label: 'Skill Level', weight: '30%', tooltip: 'How developed are your core skills in your field?', icon: Target },
  { key: 'consistency', label: 'Consistency', weight: '20%', tooltip: 'How regularly and reliably do you practice and show up?', icon: BookOpen },
  { key: 'marketValue', label: 'Market Value', weight: '25%', tooltip: "How in-demand are your skills in today's job market?", icon: Briefcase },
];

const tierOpportunities: Record<string, { opportunities: string[]; icon: React.ElementType }[]> = {
  'High Talent': [
    { opportunities: ['Leadership roles & management positions', 'International job placements'], icon: Briefcase },
    { opportunities: ['Advanced mentorship programs', 'Startup incubator access'], icon: Rocket },
    { opportunities: ['Freelancing premium projects', 'Industry speaking opportunities'], icon: Users },
  ],
  'Emerging Talent': [
    { opportunities: ['Mid-level internships & apprenticeships', 'Skill-specific bootcamps'], icon: GraduationCap },
    { opportunities: ['Peer-to-peer mentoring circles', 'Freelancing starter projects'], icon: Users },
    { opportunities: ['Career coaching sessions', 'Portfolio building workshops'], icon: Briefcase },
  ],
  'Raw Talent': [
    { opportunities: ['Entry-level internship placements', 'Foundational skills courses'], icon: GraduationCap },
    { opportunities: ['Study groups & practice communities', 'One-on-one mentorship matching'], icon: Users },
    { opportunities: ['Career exploration workshops', 'Soft skills development'], icon: BookOpen },
  ],
  'Undiscovered': [
    { opportunities: ['Self-discovery assessment program', 'Introductory skills workshops'], icon: BookOpen },
    { opportunities: ['Community meetups & networking', 'Guided career exploration'], icon: Users },
    { opportunities: ['Free foundational courses', 'Talent identification sessions'], icon: GraduationCap },
  ],
};

const nextStepCTAs = [
  { label: 'Join a Program', desc: 'Enroll in a development track tailored to your tier', icon: GraduationCap },
  { label: 'Book a Mentor', desc: 'Get matched with an experienced professional', icon: Users },
  { label: 'Start Dev Path', desc: 'Begin a structured growth journey today', icon: Rocket },
];

interface AssessmentToolProps {
  onSave?: (scores: { potential: number; skill: number; consistency: number; marketValue: number; tis: number; tier: string }) => void | Promise<void>;
  showSaveCTA?: boolean;
}

export function AssessmentTool({ onSave, showSaveCTA = true }: AssessmentToolProps) {
  const navigate = useNavigate();
  const [scores, setScores] = useState({ potential: 50, skill: 50, consistency: 50, marketValue: 50 });
  const [hasInteracted, setHasInteracted] = useState(false);
  const [saving, setSaving] = useState(false);

  const tis = calculateTIS(scores.potential, scores.skill, scores.consistency, scores.marketValue);
  const tier = getTier(tis);
  const motivation = getMotivation(tier.label);
  const opportunities = tierOpportunities[tier.label] || [];

  const handleSliderChange = (key: string, value: number) => {
    if (!hasInteracted) setHasInteracted(true);
    setScores(prev => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    if (saving) return;
    const data = { ...scores, tis, tier: tier.label };
    setSaving(true);
    try {
      if (onSave) {
        await onSave(data);
      } else {
        localStorage.setItem('braf_assessment', JSON.stringify({ ...data, id: crypto.randomUUID() }));
        navigate('/register');
      }
    } finally {
      setSaving(false);
    }
  };

  const chartData = [{ name: 'TIS', value: tis, fill: tier.color }];

  return (
    <TooltipProvider>
      <div className="max-w-3xl mx-auto">
        {/* Onboarding intro */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card border border-border rounded-lg p-3 mb-4 flex items-start gap-3"
        >
          <Info className="w-5 h-5 text-secondary mt-0.5 shrink-0" />
          <div>
            <p className="text-sm font-heading font-semibold text-foreground mb-1">How it works</p>
            <p className="text-sm text-muted-foreground font-body">
              Drag each slider to rate yourself from 0–100 across four dimensions. Your <strong>Talent Index Score (TIS)</strong> updates in real time — it's a weighted average showing your overall readiness for career opportunities.
            </p>
          </div>
        </motion.div>

        {/* Sliders */}
        <div className="space-y-4 mb-4">
          {dimensions.map(d => {
            const Icon = d.icon;
            return (
              <div key={d.key}>
                <div className="flex justify-between items-center mb-2">
                  <div className="flex items-center gap-2">
                    <Icon className="w-4 h-4 text-secondary" />
                    <label className="font-heading font-semibold text-sm text-foreground">{d.label}</label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="text-muted-foreground hover:text-foreground transition-colors">
                          <Info className="w-3.5 h-3.5" />
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" className="max-w-[200px]">
                        <p className="text-xs">{d.tooltip}</p>
                        <p className="text-xs text-muted-foreground mt-1">Weight: {d.weight}</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <span className="text-sm font-heading font-bold text-accent">{scores[d.key as keyof typeof scores]}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={scores[d.key as keyof typeof scores]}
                  onChange={e => handleSliderChange(d.key, Number(e.target.value))}
                  className="w-full h-2 bg-border rounded-full appearance-none cursor-pointer accent-accent"
                />
              </div>
            );
          })}
        </div>

        {/* TIS explanation */}
        <div className="bg-muted/10 border border-border rounded-lg p-3 mb-4">
          <p className="text-xs text-muted-foreground font-body leading-relaxed">
            <strong className="text-foreground">TIS Formula:</strong> Potential (25%) + Skill (30%) + Consistency (20%) + Market Value (25%). Scores range 0–100 and map to four tiers that unlock different career pathways.
          </p>
        </div>

        {/* Results */}
        <div className="flex flex-col items-center">
          <div className="w-36 h-36 sm:w-44 sm:h-44 relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadialBarChart cx="50%" cy="50%" innerRadius="70%" outerRadius="100%" data={chartData} startAngle={90} endAngle={-270}>
                <RadialBar dataKey="value" cornerRadius={10} background={{ fill: 'hsl(var(--border))' }} />
              </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-heading font-bold text-foreground">{Math.round(tis)}</span>
              <span className="text-xs text-muted-foreground">TIS</span>
            </div>
          </div>

          <span
            className="mt-4 px-4 py-1.5 rounded-full text-sm font-heading font-semibold"
            style={{ backgroundColor: `${tier.color}20`, color: tier.color }}
          >
            {tier.label}
          </span>

          <p className="mt-3 text-center text-sm text-muted-foreground font-body max-w-md">{motivation}</p>

          {/* Opportunities per tier */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tier.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-5 w-full"
            >
              <h3 className="text-center font-heading font-semibold text-foreground text-sm mb-4">
                Opportunities for {tier.label}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {opportunities.map((group, i) => {
                  const GIcon = group.icon;
                  return (
                    <div key={i} className="bg-card border border-border rounded-lg p-3">
                      <GIcon className="w-4 h-4 text-accent mb-2" />
                      <ul className="space-y-1">
                        {group.opportunities.map((opp, j) => (
                          <li key={j} className="text-xs text-muted-foreground font-body">{opp}</li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Next-step CTAs */}
          {showSaveCTA && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: hasInteracted ? 1 : 0.6 }}
              className="mt-6 w-full"
            >
              <h3 className="text-center font-heading font-semibold text-foreground text-sm mb-4">
                Ready to take the next step?
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                {nextStepCTAs.map((cta) => {
                  const CIcon = cta.icon;
                  return (
                    <button
                      key={cta.label}
                      onClick={handleSave} disabled={saving}
                      className="bg-card border border-border rounded-lg p-4 text-left hover:border-accent hover:shadow-md transition-all group"
                    >
                      <CIcon className="w-5 h-5 text-secondary group-hover:text-accent transition-colors mb-2" />
                      <p className="font-heading font-semibold text-sm text-foreground">{cta.label}</p>
                      <p className="text-xs text-muted-foreground mt-1">{cta.desc}</p>
                    </button>
                  );
                })}
              </div>
              <div className="text-center">
                <button onClick={handleSave} disabled={saving} className="btn-accent">
                  Save My Results & Join BRAF
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </TooltipProvider>
  );
}

export default function AssessmentSection() {
  return (
    <section id="assessment" className="public-section bg-background">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="section-heading text-center">Assess Your Talent in 4 Dimensions</h2>
          <p className="section-subheading text-center mb-6 md:mb-8">
            <a href="https://bit.ly/49iV9Uf" target="_blank" rel="noopener noreferrer" className="text-secondary underline underline-offset-4 hover:text-accent transition-colors font-semibold">
              Register your interest here
            </a>
          </p>
        </motion.div>
        <AssessmentTool />
      </div>
    </section>
  );
}
