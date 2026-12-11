import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, ResponsiveContainer, Cell } from 'recharts';

const dimData = [
  { name: 'Potential', value: 78 },
  { name: 'Skill', value: 72 },
  { name: 'Consistency', value: 68 },
  { name: 'Market', value: 76 },
];

const colors = ['#F59E0B', '#2563EB', '#22C55E', '#8B5CF6'];

export default function DashboardPreview() {
  return (
    <section className="public-section bg-card">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="section-heading text-center">Your Personal Talent Dashboard</h2>
        <p className="section-subheading text-center mb-8">Preview — Log in to see your live data.</p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto bg-foreground rounded-2xl p-4 text-primary-foreground"
        >
          <div className="grid md:grid-cols-[160px_minmax(0,1fr)] gap-4">
            {/* Sidebar */}
            <div className="flex flex-col items-center md:border-r border-primary-foreground/10 pr-4">
              <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center font-heading font-bold text-accent text-xl">AK</div>
              <p className="mt-2 font-heading font-semibold">Amara K.</p>
              <span className="text-xs px-3 py-1 rounded-full bg-secondary/20 text-secondary mt-1">Emerging Talent</span>
            </div>

            {/* Main */}
            <div className="space-y-4 min-w-0">
              <div className="grid sm:grid-cols-2 gap-4">
                {/* TIS Gauge */}
                <div className="bg-primary-foreground/5 rounded-xl p-4 flex flex-col items-center">
                  <div className="relative w-24 h-24">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="8" />
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#2563EB" strokeWidth="8" strokeDasharray={`${74 * 2.64} 264`} strokeLinecap="round" />
                    </svg>
                    <span className="absolute inset-0 flex items-center justify-center text-xl font-heading font-bold">74</span>
                  </div>
                  <p className="text-xs text-primary-foreground/60 mt-2">TIS Score</p>
                </div>

                {/* Bar chart */}
                <div className="bg-primary-foreground/5 rounded-xl p-4">
                  <ResponsiveContainer width="100%" height={100}>
                    <BarChart data={dimData}>
                      <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'rgba(255,255,255,0.5)' }} axisLine={false} tickLine={false} />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        {dimData.map((_, i) => <Cell key={i} fill={colors[i]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Roadmap */}
              <div className="bg-primary-foreground/5 rounded-xl p-4">
                <p className="text-xs text-primary-foreground/60 mb-3">Progress Roadmap</p>
                <div className="flex items-center gap-2">
                  {['Onboarded', 'In Training', 'Deployed'].map((stage, i) => (
                    <div key={stage} className="flex-1 flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i <= 1 ? 'bg-accent text-foreground' : 'bg-primary-foreground/10 text-primary-foreground/40'}`}>
                        {i + 1}
                      </div>
                      <span className="text-xs mt-1 text-primary-foreground/60">{stage}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {['Suggested Course', 'Freelance Opportunity', 'Mentor Match'].map(r => (
                  <div key={r} className="bg-primary-foreground/5 rounded-xl p-3 text-center">
                    <p className="text-xs font-heading font-semibold text-accent">{r}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
