import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { RadialBarChart, RadialBar, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { calculateTIS, getTier, getMotivation } from '@/lib/tis';

const dimensions = [
  { key: 'potential', label: 'Potential', tooltip: 'How quickly do you learn and generate new ideas?' },
  { key: 'skill', label: 'Skill Level', tooltip: 'How developed are your core skills in your field?' },
  { key: 'consistency', label: 'Consistency', tooltip: 'How regularly and reliably do you practice and show up?' },
  { key: 'marketValue', label: 'Market Value', tooltip: "How in-demand are your skills in today's job market?" },
];

interface AssessmentToolProps {
  onSave?: (scores: { potential: number; skill: number; consistency: number; marketValue: number; tis: number; tier: string }) => void;
  showSaveCTA?: boolean;
}

export function AssessmentTool({ onSave, showSaveCTA = true }: AssessmentToolProps) {
  const navigate = useNavigate();
  const [scores, setScores] = useState({ potential: 50, skill: 50, consistency: 50, marketValue: 50 });

  const tis = calculateTIS(scores.potential, scores.skill, scores.consistency, scores.marketValue);
  const tier = getTier(tis);
  const motivation = getMotivation(tier.label);

  const handleSave = () => {
    const data = { ...scores, tis, tier: tier.label };
    localStorage.setItem('braf_assessment', JSON.stringify(data));
    if (onSave) {
      onSave(data);
    } else {
      navigate('/register');
    }
  };

  const chartData = [{ name: 'TIS', value: tis, fill: tier.color }];

  return (
    <div className="max-w-2xl mx-auto">
      <div className="space-y-6 mb-8">
        {dimensions.map(d => (
          <div key={d.key}>
            <div className="flex justify-between items-center mb-2">
              <label className="font-heading font-semibold text-sm text-foreground" title={d.tooltip}>{d.label}</label>
              <span className="text-sm font-heading font-bold text-accent">{scores[d.key as keyof typeof scores]}</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={scores[d.key as keyof typeof scores]}
              onChange={e => setScores(prev => ({ ...prev, [d.key]: Number(e.target.value) }))}
              className="w-full h-2 bg-border rounded-full appearance-none cursor-pointer accent-accent"
            />
            <p className="text-xs text-muted-foreground mt-1">{d.tooltip}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center">
        <div className="w-48 h-48 relative">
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

        {showSaveCTA && (
          <button onClick={handleSave} className="btn-accent mt-6">
            Save My Results & Join BRAF
          </button>
        )}
      </div>
    </div>
  );
}

export default function AssessmentSection() {
  return (
    <section id="assessment" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
          <h2 className="section-heading text-center">Assess Your Talent in 4 Dimensions</h2>
          <p className="section-subheading text-center mb-12">Move the sliders to see your Talent Index Score (TIS) in real time.</p>
        </motion.div>
        <AssessmentTool />
      </div>
    </section>
  );
}
