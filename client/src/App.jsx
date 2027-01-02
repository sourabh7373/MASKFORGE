import {
  DashboardDatasets,
  DashboardTeam,
  DashboardProjects,
  DashboardMasking,
  DashboardClassification
} from './components/DashboardViews';


import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  Shield, Zap, CheckCircle2, ArrowRight, Menu, X, Sun, Moon, 
  Lock, Activity, BarChart3, Users, Settings, LogOut, Sparkles, 
  Layers, Server, HelpCircle, ChevronRight, User, 
  FileText, Plus, Trash2, AlertCircle
} from 'lucide-react';

export default function App() {
  const [theme, setTheme] = useState('dark');
  const [user, setUser] = useState(null);
  const [loadingAuth, setLoadingAuth] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('maskforge_theme') || 'light';
    setTheme(savedTheme);
    if (savedTheme === 'dark') {
      document.body.classList.remove('light-theme');
    } else {
      document.body.classList.add('light-theme');
    }


    const token = localStorage.getItem('maskforge_token');
    const storedUser = localStorage.getItem('maskforge_user');
    if (token && storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('maskforge_token');
        localStorage.removeItem('maskforge_user');
      }
    }
    setLoadingAuth(false);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('maskforge_theme', nextTheme);
    if (nextTheme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  };

  const handleLogin = (userData, token) => {
    setUser(userData);
    localStorage.setItem('maskforge_token', token);
    localStorage.setItem('maskforge_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('maskforge_token');
    localStorage.removeItem('maskforge_user');
  };

  if (loadingAuth) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: 'var(--bg-primary)', color: 'var(--text-main)' }}>
        <div style={{ textAlign: 'center' }}>
          <Shield className="animate-spin" size={48} style={{ color: 'var(--accent-primary)', margin: '0 auto 16px' }} />
          <p>Loading MASKFORGE...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage theme={theme} toggleTheme={toggleTheme} user={user} onLogout={handleLogout} />} />
      <Route path="/login" element={<AuthPage mode="login" onLogin={handleLogin} theme={theme} toggleTheme={toggleTheme} />} />
      <Route path="/register" element={<AuthPage mode="register" onLogin={handleLogin} theme={theme} toggleTheme={toggleTheme} />} />
      <Route path="/dashboard/*" element={user ? <DashboardLayout user={user} onLogout={handleLogout} theme={theme} toggleTheme={toggleTheme} /> : <AuthPage mode="login" onLogin={handleLogin} theme={theme} toggleTheme={toggleTheme} />} />
    </Routes>
  );
}

function HomePage({ theme, toggleTheme, user, onLogout }) {
  const navigate = useNavigate();
  const [openFaq, setOpenFaq] = useState(null);

  const faqs = [
    { q: "What is MASKFORGE and how does it work?", a: "MASKFORGE is an enterprise-grade AI and data masking platform that secures your sensitive production datasets, secures AI inference pipelines, and provides robust SaaS infrastructure management." },
    { q: "Is my data secure during masking and processing?", a: "Yes, 100%. MASKFORGE utilizes zero-knowledge encryption and local vault processing to ensure no raw PII ever touches unauthorized endpoints." },
    { q: "Can I integrate MASKFORGE with my existing CI/CD pipeline?", a: "Absolutely. We provide comprehensive REST APIs, webhook triggers, and CLI tools that seamlessly integrate into GitHub Actions, GitLab CI, and Jenkins." },
    { q: "What pricing tiers do you offer?", a: "We offer flexible plans ranging from our Developer Sandbox ($0/mo) to Professional Team ($49/mo) and custom Enterprise solutions." }
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-primary)' }}>
      <nav style={{ 
        position: 'sticky', top: 0, zIndex: 100, backdropFilter: 'blur(12px)',
        backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)',
        padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div style={{ 
            width: '40px', height: '40px', borderRadius: '10px', background: 'linear-gradient(135deg, var(--accent-primary), #818cf8)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 4px 12px var(--accent-glow)'
          }}>
            <Shield size={22} />
          </div>
          <span style={{ fontSize: '20px', fontWeight: '800', color: 'var(--text-heading)', letterSpacing: '-0.5px' }}>
            MASK<span style={{ color: 'var(--accent-primary)' }}>FORGE</span>
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '32px' }}>
          <a href="#features" style={{ color: 'var(--text-main)', fontSize: '15px', fontWeight: '500' }}>Features</a>
          <a href="#how-it-works" style={{ color: 'var(--text-main)', fontSize: '15px', fontWeight: '500' }}>How It Works</a>
          <a href="#benefits" style={{ color: 'var(--text-main)', fontSize: '15px', fontWeight: '500' }}>Use Cases</a>
          <a href="#pricing" style={{ color: 'var(--text-main)', fontSize: '15px', fontWeight: '500' }}>Pricing</a>
          <a href="#faq" style={{ color: 'var(--text-main)', fontSize: '15px', fontWeight: '500' }}>FAQ</a>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={toggleTheme} className="btn btn-secondary" style={{ padding: '8px 12px', borderRadius: '8px' }} title="Toggle Theme">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <button onClick={() => navigate('/dashboard')} className="btn btn-primary">
              Dashboard <ArrowRight size={16} />
            </button>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <button onClick={() => navigate('/login')} className="btn btn-secondary">Sign In</button>
              <button onClick={() => navigate('/register')} className="btn btn-primary">Get Started <ArrowRight size={16} /></button>
            </div>
          )}
        </div>
      </nav>

      <section style={{ 
        padding: '100px 24px 80px', textAlign: 'center', maxWidth: '1000px', margin: '0 auto',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '24px'
      }}>
        <div className="badge" style={{ padding: '6px 16px', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={14} /> MASKFORGE v4.2 Released — Enterprise AI Data Masking & Pipeline Governance
        </div>

        <h1 style={{ fontSize: 'clamp(40px, 6vw, 64px)', fontWeight: '800', color: 'var(--text-heading)', lineHeight: 1.15, letterSpacing: '-1.5px' }}>
          Secure Your Data. <br />
          <span style={{ background: 'linear-gradient(135deg, var(--accent-primary), #c084fc)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Empower Your SaaS.
          </span>
        </h1>

        <p style={{ fontSize: '18px', color: 'var(--text-muted)', maxWidth: '700px', lineHeight: 1.6 }}>
          The premier platform for dynamic data masking, compliance automation, and real-time AI security. Protect PII, accelerate testing cycles, and scale with confidence.
        </p>

        <div style={{ display: 'flex', gap: '16px', marginTop: '16px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button onClick={() => navigate(user ? '/dashboard' : '/register')} className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '16px' }}>
            Get Started Free <ArrowRight size={18} />
          </button>
          <a href="#features" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '16px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            Explore Features
          </a>
        </div>

        <div style={{ 
          marginTop: '48px', width: '100%', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)',
          borderRadius: '16px', padding: '24px', boxShadow: 'var(--shadow-lg)', textAlign: 'left', overflow: 'hidden'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#ef4444' }}></div>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#f59e0b' }}></div>
              <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: '#10b981' }}></div>
              <span style={{ fontSize: '13px', color: 'var(--text-muted)', marginLeft: '8px' }}>maskforge-live-telemetry.json</span>
            </div>
            <span className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>Active Pipeline</span>
          </div>
          <pre style={{ fontFamily: 'ui-monospace, monospace', fontSize: '14px', color: 'var(--accent-primary)', overflowX: 'auto', padding: '12px', background: 'var(--bg-primary)', borderRadius: '8px' }}>
{`{
  "pipeline_id": "mf_prod_9841a",
  "status": "SECURE",
  "records_masked_today": "1,428,950",
  "pii_leakage_prevented": "100%",
  "encryption_cipher": "AES-256-GCM + Zero-Knowledge Vault"
}`}
          </pre>
        </div>
      </section>

      <section id="features" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="badge">Platform Capabilities</span>
            <h2 style={{ fontSize: '36px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '12px' }}>Engineered for Enterprise Scale</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '16px', maxWidth: '600px', margin: '8px auto 0' }}>Everything you need to safeguard sensitive workloads and manage multi-tenant SaaS environments.</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            {[
              { icon: <Shield size={28} style={{ color: 'var(--accent-primary)' }} />, title: "Dynamic PII Masking", desc: "Instantly detect and obfuscate emails, credit cards, SSNs, and custom token formats across SQL, NoSQL, and REST payloads." },
              { icon: <Zap size={28} style={{ color: 'var(--warning)' }} />, title: "Lightning Fast Inference", desc: "Optimized C++ core engine delivers sub-millisecond masking overhead for high-throughput AI and microservices." },
              { icon: <Lock size={28} style={{ color: 'var(--success)' }} />, title: "Zero-Knowledge Vault", desc: "Cryptographic separation guarantees that decryption keys remain solely in your trusted perimeter." },
              { icon: <BarChart3 size={28} style={{ color: '#3b82f6' }} />, title: "Advanced Analytics", desc: "Real-time auditing, compliance reporting, and throughput monitoring directly from your unified dashboard." },
              { icon: <Server size={28} style={{ color: '#ec4899' }} />, title: "Multi-Cloud & On-Prem", desc: "Deploy seamlessly on AWS, GCP, Azure, or air-gapped private data centers with immutable Docker containers." },
              { icon: <Users size={28} style={{ color: '#8b5cf6' }} />, title: "Role-Based Access Control", desc: "Granular permission tiers, audit logs, and SOC2-ready governance controls for enterprise teams." }
            ].map((feat, idx) => (
              <div key={idx} style={{ 
                background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px',
                display: 'flex', flexDirection: 'column', gap: '16px', transition: 'var(--transition)'
              }}>
                <div style={{ width: '56px', height: '56px', borderRadius: '12px', background: 'var(--bg-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-color)' }}>
                  {feat.icon}
                </div>
                <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-heading)' }}>{feat.title}</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.6' }}>{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how-it-works" style={{ padding: '100px 24px', maxWidth: '1100px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <span className="badge">Seamless Integration</span>
          <h2 style={{ fontSize: '36px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '12px' }}>How MASKFORGE Works</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>Get up and running in less than 3 minutes with our frictionless pipeline setup.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '32px' }}>
          {[
            { step: "01", title: "Connect Data Source", desc: "Link your database, API gateway, or log collector using our secure connector SDK or REST hooks." },
            { step: "02", title: "Define Masking Rules", desc: "Configure automated PII detection policies or apply custom regex and tokenization rules with a single click." },
            { step: "03", title: "Secure & Monitor", desc: "Enjoy continuous real-time data protection, compliance reporting, and instant threat alerting." }
          ].map((item, idx) => (
            <div key={idx} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '36px', position: 'relative' }}>
              <span style={{ fontSize: '48px', fontWeight: '800', color: 'var(--accent-primary)', opacity: 0.2, position: 'absolute', top: '20px', right: '24px' }}>{item.step}</span>
              <h3 style={{ fontSize: '22px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '12px' }}>{item.title}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.6' }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="benefits" style={{ padding: '80px 24px', backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px', alignItems: 'center' }}>
          <div>
            <span className="badge">Proven Impact</span>
            <h2 style={{ fontSize: '36px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '12px', marginBottom: '20px' }}>Why Industry Leaders Trust MASKFORGE</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {[
                { title: "100% Compliance Guarantee", desc: "Meet GDPR, HIPAA, CCPA, and SOC2 requirements effortlessly without slowing down engineering velocity." },
                { title: "Zero Production Risk", desc: "Safely clone and mask production datasets for staging and developer environments instantly." },
                { title: "AI Model Protection", desc: "Prevent accidental prompt injection and PII leakage into third-party LLM APIs." }
              ].map((b, i) => (
                <div key={i} style={{ display: 'flex', gap: '16px' }}>
                  <div style={{ marginTop: '4px' }}><CheckCircle2 size={22} style={{ color: 'var(--success)' }} /></div>
                  <div>
                    <h4 style={{ fontSize: '18px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '4px' }}>{b.title}</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>{b.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '40px', boxShadow: 'var(--shadow-lg)' }}>
            <h3 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)', marginBottom: '24px' }}>Trusted by Modern Engineering Teams</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', textAlign: 'center' }}>
              <div style={{ padding: '20px', background: 'var(--bg-primary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--accent-primary)' }}>99.99%</div>
                <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>Uptime SLA</div>
              </div>
              <div style={{ padding: '20px', background: 'var(--bg-primary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '32px', fontWeight: '800', color: 'var(--success)' }}>10B+</div>
                <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>Records Masked</div>
              </div>
              <div style={{ padding: '20px', background: 'var(--bg-primary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '32px', fontWeight: '800', color: '#3b82f6' }}>&lt; 1ms</div>
                <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>Latency Overhead</div>
              </div>
              <div style={{ padding: '20px', background: 'var(--bg-primary)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
                <div style={{ fontSize: '32px', fontWeight: '800', color: '#ec4899' }}>24/7</div>
                <div style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '4px' }}>Expert Support</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="pricing" style={{ padding: '100px 24px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <span className="badge">Simple & Predictable Pricing</span>
          <h2 style={{ fontSize: '36px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '12px' }}>Invest in Absolute Security</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '16px' }}>Choose the plan that fits your stage of growth. No hidden fees.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '32px' }}>
          {[
            { name: "Developer Sandbox", price: "$0", period: "forever", desc: "Perfect for testing and small sandbox projects.", features: ["Up to 10,000 records/mo", "Basic PII masking rules", "Community support", "1 API Key"], popular: false },
            { name: "Professional Team", price: "$49", period: "per month", desc: "Ideal for growing SaaS applications and startups.", features: ["Up to 1,000,000 records/mo", "Advanced AI prompt filtering", "Priority email support", "5 Team Members", "Custom Webhooks"], popular: true },
            { name: "Enterprise Scale", price: "$199", period: "per month", desc: "Maximum security, compliance, and dedicated support.", features: ["Unlimited records", "Zero-Knowledge Vault integration", "Dedicated Account Manager", "99.99% Uptime SLA", "SOC2 Type II compliance pack"], popular: false }
          ].map((plan, idx) => (
            <div key={idx} style={{ 
              background: 'var(--bg-secondary)', border: plan.popular ? '2px solid var(--accent-primary)' : '1px solid var(--border-color)',
              borderRadius: '20px', padding: '40px', display: 'flex', flexDirection: 'column', position: 'relative', boxShadow: 'var(--shadow-lg)'
            }}>
              {plan.popular && (
                <div style={{ 
                  position: 'absolute', top: '-14px', left: '50%', transform: 'translateX(-50%)', backgroundColor: 'var(--accent-primary)',
                  color: '#fff', fontSize: '12px', fontWeight: '700', padding: '4px 16px', borderRadius: '9999px'
                }}>
                  MOST POPULAR
                </div>
              )}
              <h3 style={{ fontSize: '22px', fontWeight: '700', color: 'var(--text-heading)' }}>{plan.name}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '4px', marginBottom: '24px' }}>{plan.desc}</p>
              
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginBottom: '24px' }}>
                <span style={{ fontSize: '48px', fontWeight: '800', color: 'var(--text-heading)' }}>{plan.price}</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '15px' }}>{plan.period}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '32px', flex: 1 }}>
                {plan.features.map((feat, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <CheckCircle2 size={18} style={{ color: 'var(--success)' }} />
                    <span style={{ fontSize: '15px', color: 'var(--text-main)' }}>{feat}</span>
                  </div>
                ))}
              </div>

              <button onClick={() => navigate('/register')} className={`btn ${plan.popular ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%', padding: '14px' }}>
                {plan.price === '$0' ? 'Start Free Sandbox' : 'Choose Plan'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section style={{ padding: '80px 24px', backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', borderBottom: '1px solid var(--border-color)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <span className="badge">Customer Success Stories</span>
            <h2 style={{ fontSize: '36px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '12px' }}>Loved by Engineering Leaders</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
            {[
              { quote: "MASKFORGE saved our team months of compliance engineering. We integrated their masking pipeline into our staging environment in an afternoon.", author: "Sarah Jenkins", role: "VP of Engineering at CloudScale" },
              { quote: "The sub-millisecond AI data filtering has been a game-changer for our LLM applications. We never worry about accidental PII leaks anymore.", author: "David Vance", role: "CTO at GenAI Labs" },
              { quote: "Clean APIs, rock-solid uptime, and incredible developer experience. MASKFORGE is an indispensable part of our SaaS tech stack.", author: "Elena Rostova", role: "Lead Architect at FinTech Secure" }
            ].map((t, i) => (
              <div key={i} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '24px' }}>
                <p style={{ fontSize: '16px', fontStyle: 'italic', color: 'var(--text-main)', lineHeight: '1.6' }}>"{t.quote}"</p>
                <div>
                  <h4 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-heading)' }}>{t.author}</h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" style={{ padding: '100px 24px', maxWidth: '800px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <span className="badge">Got Questions?</span>
          <h2 style={{ fontSize: '36px', fontWeight: '700', color: 'var(--text-heading)', marginTop: '12px' }}>Frequently Asked Questions</h2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {faqs.map((faq, idx) => (
            <div key={idx} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
              <button 
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                style={{ width: '100%', padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', color: 'var(--text-heading)', fontWeight: '600', fontSize: '17px', textAlign: 'left' }}
              >
                <span>{faq.q}</span>
                <ChevronRight size={20} style={{ transform: openFaq === idx ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s' }} />
              </button>
              {openFaq === idx && (
                <div style={{ padding: '0 24px 20px', color: 'var(--text-muted)', fontSize: '15px', lineHeight: '1.6' }}>
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer style={{ backgroundColor: 'var(--bg-secondary)', borderTop: '1px solid var(--border-color)', padding: '60px 32px 32px' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '40px', marginBottom: '40px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                <Shield size={18} />
              </div>
              <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-heading)' }}>MASKFORGE</span>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6' }}>
              Enterprise data masking and AI governance platform for high-velocity engineering teams.
            </p>
          </div>

          {[
            { title: "Product", links: ["Features", "Security", "Enterprise", "Pricing", "Changelog"] },
            { title: "Resources", links: ["Documentation", "API Reference", "Status", "Guides", "Community"] },
            { title: "Company", links: ["About Us", "Careers", "Blog", "Press Kit", "Contact"] },
            { title: "Legal", links: ["Privacy Policy", "Terms of Service", "Security Whitepaper", "GDPR", "SOC 2"] }
          ].map((col, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <h4 style={{ fontSize: '15px', fontWeight: '700', color: 'var(--text-heading)' }}>{col.title}</h4>
              {col.links.map((link, j) => (
                <a key={j} href="#" style={{ fontSize: '14px', color: 'var(--text-muted)', transition: 'color 0.2s' }}>{link}</a>
              ))}
            </div>
          ))}
        </div>

        <div style={{ maxWidth: '1200px', margin: '0 auto', borderTop: '1px solid var(--border-color)', paddingTop: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)' }}>&copy; {new Date().getFullYear()} MASKFORGE Inc. All rights reserved.</p>
          <div style={{ display: 'flex', gap: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>
            <a href="#">Twitter</a>
            <a href="#">GitHub</a>
            <a href="#">LinkedIn</a>
            <a href="#">Discord</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function AuthPage({ mode, onLogin, theme, toggleTheme }) {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(mode === 'login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const endpoint = isLogin ? '/api/v1/auth/login' : '/api/v1/auth/register';
      const payload = isLogin ? { email, password } : { firstName: name.split(' ')[0] || name, lastName: name.split(' ').slice(1).join(' ') || 'User', email, password, organizationName: `${name.split(' ')[0] || name}'s Organization` };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (data.success) {
        const userObj = data.data.user;
        const token = data.data.token;
        onLogin(userObj, token);
        navigate('/dashboard');
      } else {
        setError(data.error?.message || data.message || 'Authentication failed.');
      }
    } catch (err) {
      setError('Network error during authentication.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-primary)', padding: '24px', position: 'relative' }}>
      <button onClick={toggleTheme} style={{ position: 'absolute', top: '24px', right: '24px' }} className="btn btn-secondary" title="Toggle Theme">
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>

      <div style={{ width: '100%', maxWidth: '440px', background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '20px', padding: '40px', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '32px', cursor: 'pointer' }} onClick={() => navigate('/')}>
          <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Shield size={20} />
          </div>
          <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-heading)' }}>MASKFORGE</span>
        </div>

        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)', marginBottom: '8px' }}>
          {isLogin ? 'Welcome back' : 'Create your account'}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px' }}>
          {isLogin ? 'Enter your credentials to access your dashboard' : 'Start your 14-day free developer trial. No credit card required.'}
        </p>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: 'var(--danger)', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', marginBottom: '20px' }}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {!isLogin && (
            <div>
              <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '6px' }}>Full Name</label>
              <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Alex Morgan" 
                style={{ width: '100%', padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-main)', fontSize: '15px' }} 
              />
            </div>
          )}

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '6px' }}>Email Address</label>
            <input 
              type="email" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              placeholder="alex@company.com" 
              required 
              style={{ width: '100%', padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-main)', fontSize: '15px' }} 
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '6px' }}>Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              placeholder="••••••••••••" 
              required 
              style={{ width: '100%', padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-main)', fontSize: '15px' }} 
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%', padding: '14px', marginTop: '8px' }}>
            {loading ? 'Please wait...' : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div style={{ marginTop: '24px', textAlign: 'center', fontSize: '14px', color: 'var(--text-muted)' }}>
          {isLogin ? "Don't have an account? " : "Already have an account? "}
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            style={{ color: 'var(--accent-primary)', fontWeight: '600', background: 'none', border: 'none', cursor: 'pointer' }}
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </button>
        </div>
      </div>
    </div>
  );
}

function DashboardLayout({ user, onLogout, theme, toggleTheme }) {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { label: 'Overview', path: '/dashboard', icon: <BarChart3 size={18} /> },
    { label: 'Pipelines & Projects', path: '/dashboard/projects', icon: <Layers size={18} /> },
    { label: 'Datasets & Processing', path: '/dashboard/datasets', icon: <FileText size={18} /> },
    { label: 'API Keys', path: '/dashboard/apikeys', icon: <Lock size={18} /> },
    { label: 'Audit Logs', path: '/dashboard/logs', icon: <Activity size={18} /> },
    { label: 'Team Members', path: '/dashboard/team', icon: <Users size={18} /> },
    { label: 'Sensitive Data Classification', path: '/dashboard/classification', icon: <Lock size={18} /> },
    { label: 'Advanced Data Masking', path: '/dashboard/masking', icon: <Lock size={18} /> },

    { label: 'Account Settings', path: '/dashboard/settings', icon: <Settings size={18} /> }
  ];

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: 'var(--bg-primary)', position: 'relative' }}>
      <div 
        onClick={() => setSidebarOpen(false)}
        className={`sidebar-overlay ${sidebarOpen ? 'open' : ''}`}
        style={{ display: 'none', position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 45 }}
      />

      <aside className={`dashboard-sidebar ${sidebarOpen ? 'open' : ''}`} style={{ 
        width: 'var(--sidebar-width)', minWidth: 'var(--sidebar-width)', backgroundColor: 'var(--bg-secondary)', borderRight: '1px solid var(--border-color)',
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, bottom: 0, left: 0, zIndex: 50,
        boxSizing: 'border-box', transition: 'transform 0.3s ease'
      }}>
        <div style={{ padding: '24px', display: 'flex', alignItems: 'center', gap: '12px', borderBottom: '1px solid var(--border-color)' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '8px', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Shield size={20} />
          </div>
          <span style={{ fontSize: '18px', fontWeight: '800', color: 'var(--text-heading)' }}>MASKFORGE</span>
        </div>

        <div style={{ padding: '20px 16px', display: 'flex', flexDirection: 'column', gap: '6px', flex: 1, overflowY: 'auto' }}>
          <div style={{ fontSize: '11px', fontWeight: '700', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', padding: '0 12px 8px' }}>
            Main Menu
          </div>
          {navItems.map((item, idx) => {
            const active = location.pathname === item.path;
            return (
              <Link 
                key={idx} 
                to={item.path}
                onClick={() => setSidebarOpen(false)}
                style={{ 
                  display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 16px', borderRadius: '10px',
                  fontSize: '15px', fontWeight: active ? '600' : '500', 
                  backgroundColor: active ? 'var(--accent-glow)' : 'transparent',
                  color: active ? 'var(--accent-primary)' : 'var(--text-main)',
                  transition: 'var(--transition)'
                }}
              >
                {item.icon}
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div style={{ padding: '16px', borderTop: '1px solid var(--border-color)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', background: 'var(--bg-primary)', borderRadius: '10px', marginBottom: '12px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: '700' }}>
              {(user?.name || user?.firstName || user?.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name || user?.firstName || user?.email || 'User'}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user.email}</div>
            </div>
          </div>
          <button onClick={onLogout} style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '10px', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--danger)', borderRadius: '8px', fontSize: '14px', fontWeight: '600' }}>
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </aside>

      <div className="dashboard-main-content" style={{ flex: 1, marginLeft: 'var(--sidebar-width)', width: 'calc(100% - var(--sidebar-width))', minWidth: 0, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflowX: 'hidden' }}>
        <header style={{ 
          height: '70px', backgroundColor: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 32px', position: 'sticky', top: 0, zIndex: 40,
          boxSizing: 'border-box'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button 
              onClick={() => setSidebarOpen(!sidebarOpen)} 
              className="btn btn-secondary mobile-menu-btn" 
              style={{ display: 'none', padding: '8px', borderRadius: '8px', alignItems: 'center', justifyContent: 'center' }}
              title="Toggle Sidebar"
            >
              <Menu size={20} />
            </button>
            <h1 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-heading)', margin: 0 }}>
              {navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'}
            </h1>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button onClick={toggleTheme} className="btn btn-secondary" style={{ padding: '8px 12px', borderRadius: '8px' }} title="Toggle Theme">
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>
              {user.plan || 'Professional Plan'}
            </div>
          </div>
        </header>

        <main style={{ padding: '32px', flex: 1, minWidth: 0, boxSizing: 'border-box' }}>
          <Routes>
            <Route path="/" element={<DashboardOverview user={user} />} />
            <Route path="/projects" element={<DashboardProjects />} />
            <Route path="/datasets" element={<DashboardDatasets />} />
            <Route path="/apikeys" element={<DashboardApiKeys />} />
            <Route path="/classification" element={<DashboardClassification />} />

            <Route path="/logs" element={<DashboardLogs />} />
            <Route path="/masking" element={<DashboardMasking />} />
            <Route path="/team" element={<DashboardTeam />} />
            <Route path="/settings" element={<DashboardSettings user={user} />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function DashboardOverview({ user }) {
const API_BASE = '/api/v1';

  const [showNewPipelineModal, setShowNewPipelineModal] = useState(false);
  const [pipelineName, setPipelineName] = useState('');
  const [pipelineDescription, setPipelineDescription] = useState('');
  const [pipelineStages, setPipelineStages] = useState([
    { id: 'stage_1', name: 'Sensitive Data Discovery', type: 'Discovery', enabled: true },
    { id: 'stage_2', name: 'Intelligent Data Masking', type: 'Masking', enabled: true },
    { id: 'stage_3', name: 'Quality Validation & Audit', type: 'Validation', enabled: true }
  ]);
  const [newStageName, setNewStageName] = useState('');
  const [newStageType, setNewStageType] = useState('Masking');
  const [isDefaultPipeline, setIsDefaultPipeline] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const handleAddStage = () => {
    if (!newStageName.trim()) return;
    setPipelineStages([
      ...pipelineStages,
      { id: 'stage_' + Date.now(), name: newStageName.trim(), type: newStageType, enabled: true }
    ]);
    setNewStageName('');
  };

  const handleRemoveStage = (id) => {
    if (pipelineStages.length <= 1) {
      setError('A pipeline must contain at least one stage.');
      return;
    }
    setError('');
    setPipelineStages(pipelineStages.filter(s => s.id !== id));
  };

  const handleMoveStage = (index, direction) => {
    const newStages = [...pipelineStages];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= newStages.length) return;
    const temp = newStages[index];
    newStages[index] = newStages[targetIndex];
    newStages[targetIndex] = temp;
    setPipelineStages(newStages);
  };

  const handleCreatePipeline = (e) => {
    e.preventDefault();
    if (!pipelineName.trim()) {
      setError('Pipeline Name is required.');
      return;
    }
    if (pipelineStages.length === 0) {
      setError('At least one pipeline stage is required.');
      return;
    }

    setSubmitting(true);
    setError('');

    const token = localStorage.getItem('maskforge_token');
    const currentUser = JSON.parse(localStorage.getItem('maskforge_user') || '{}');
    const orgId = currentUser.organizationId || '';

    // Reusing existing project / pipeline creation backend API endpoint POST /api/v1/projects
    fetch(`${API_BASE}/projects`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
        ...(orgId ? { 'x-organization-id': orgId } : {})
      },
      body: JSON.stringify({
        name: pipelineName.trim(),
        description: pipelineDescription.trim() || 'Created via New Pipeline wizard',
        status: 'Active',
        environment: isDefaultPipeline ? 'Production' : 'Development',
        tags: pipelineStages.map(s => s.name)
      })
    })
      .then(res => res.json())
      .then(j => {
        if (j.success) {
          setSuccessMsg('Pipeline created successfully and registered in pipeline management!');
          setTimeout(() => setSuccessMsg(''), 4000);
          setShowNewPipelineModal(false);
          setPipelineName('');
          setPipelineDescription('');
          setPipelineStages([
            { id: 'stage_1', name: 'Sensitive Data Discovery', type: 'Discovery', enabled: true },
            { id: 'stage_2', name: 'Intelligent Data Masking', type: 'Masking', enabled: true },
            { id: 'stage_3', name: 'Quality Validation & Audit', type: 'Validation', enabled: true }
          ]);
          setIsDefaultPipeline(true);
        } else {
          setError(j.error?.message || 'Failed to create pipeline');
        }
      })
      .catch(err => setError(err.message || 'Network error'))
      .finally(() => setSubmitting(false));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      {successMsg && (
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid #10b981', color: '#10b981', padding: '12px 16px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' }}>
          ✓ {successMsg}
        </div>
      )}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)', marginBottom: '4px' }}>Welcome back, {user.name}! 👋</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Here is your real-time telemetry and pipeline performance overview.</p>
        </div>
        <button className="btn btn-primary" onClick={() => {
          setError('');
          setPipelineName('');
          setPipelineDescription('');
          setShowNewPipelineModal(true);
        }}>
          <Plus size={16} /> New Pipeline
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
      {showNewPipelineModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px' }}>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', width: '100%', maxWidth: '650px', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px', boxShadow: 'var(--shadow-lg)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-heading)' }}>New Pipeline Creation Wizard</h3>
              <button onClick={() => setShowNewPipelineModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '10px 14px', borderRadius: '8px', fontSize: '14px', fontWeight: '500' }}>
                ✕ {error}
              </div>
            )}

            <form onSubmit={handleCreatePipeline} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>Pipeline Name *</label>
                <input 
                  type="text" 
                  value={pipelineName} 
                  onChange={e => setPipelineName(e.target.value)} 
                  placeholder="e.g. Customer Vault Data Synchronization" 
                  required
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)', fontSize: '14px' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>Description (Optional)</label>
                <textarea 
                  value={pipelineDescription} 
                  onChange={e => setPipelineDescription(e.target.value)} 
                  placeholder="Describe the data privacy workflow scope and target secure store..."
                  rows={2}
                  style={{ padding: '10px 14px', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)', fontSize: '14px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <label style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>Pipeline Stages ({pipelineStages.length})</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {pipelineStages.map((stage, index) => (
                    <div key={stage.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '12px', fontWeight: '700', padding: '2px 8px', borderRadius: '4px', background: 'var(--accent-primary)', color: '#fff' }}>#{index + 1}</span>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>{stage.name}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Type: {stage.type}</div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button type="button" onClick={() => handleMoveStage(index, -1)} disabled={index === 0} style={{ padding: '4px 8px', background: 'none', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: index === 0 ? 'not-allowed' : 'pointer', color: 'var(--text-heading)', opacity: index === 0 ? 0.5 : 1 }}>↑</button>
                        <button type="button" onClick={() => handleMoveStage(index, 1)} disabled={index === pipelineStages.length - 1} style={{ padding: '4px 8px', background: 'none', border: '1px solid var(--border-color)', borderRadius: '4px', cursor: index === pipelineStages.length - 1 ? 'not-allowed' : 'pointer', color: 'var(--text-heading)', opacity: index === pipelineStages.length - 1 ? 0.5 : 1 }}>↓</button>
                        <button type="button" onClick={() => handleRemoveStage(stage.id)} style={{ padding: '4px 8px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', borderRadius: '4px', cursor: 'pointer', color: '#ef4444', fontSize: '12px' }}>Remove</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  <input 
                    type="text" 
                    value={newStageName} 
                    onChange={e => setNewStageName(e.target.value)} 
                    placeholder="New stage name (e.g. Encryption Vault)" 
                    style={{ flex: 1, padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)', fontSize: '13px' }}
                  />
                  <select 
                    value={newStageType} 
                    onChange={e => setNewStageType(e.target.value)}
                    style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid var(--border-color)', background: 'var(--bg-primary)', color: 'var(--text-heading)', fontSize: '13px' }}
                  >
                    <option value="Discovery">Discovery</option>
                    <option value="Masking">Masking</option>
                    <option value="Validation">Validation</option>
                    <option value="Synthetic">Synthetic</option>
                    <option value="Export">Export</option>
                  </select>
                  <button type="button" onClick={handleAddStage} className="btn btn-secondary" style={{ padding: '8px 14px', fontSize: '13px' }}>Add Stage</button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', background: 'var(--bg-primary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                <input 
                  type="checkbox" 
                  id="defaultPipelineToggle" 
                  checked={isDefaultPipeline} 
                  onChange={e => setIsDefaultPipeline(e.target.checked)}
                  style={{ width: '18px', height: '18px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
                />
                <label htmlFor="defaultPipelineToggle" style={{ fontSize: '14px', fontWeight: '500', color: 'var(--text-heading)', cursor: 'pointer' }}>
                  Set as Default Production Pipeline for Organization
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '8px' }}>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowNewPipelineModal(false)}
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  disabled={submitting}
                >
                  {submitting ? 'Creating Pipeline...' : 'Create Pipeline'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>Recent Pipeline Activity</h3>
            <span style={{ fontSize: '13px', color: 'var(--accent-primary)', fontWeight: '600', cursor: 'pointer' }}>View All</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {[
              { title: "Prod-US-East Customer DB Masking", time: "10 minutes ago", status: "Success", records: "142,900 records" },
              { title: "AI LLM Prompt Sanitizer Hook", time: "1 hour ago", status: "Success", records: "45,210 requests" },
              { title: "Staging GDPR Compliance Scrub", time: "4 hours ago", status: "Success", records: "890,100 records" },
              { title: "Financial Ledger Vault Sync", time: "Yesterday", status: "Success", records: "12,400 records" }
            ].map((act, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)' }}></div>
                  <div>
                    <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>{act.title}</div>
                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{act.time} &bull; {act.records}</div>
                  </div>
                </div>
                <span className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>{act.status}</span>
              </div>
            ))}
          </div>
        </div>

        <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', color: 'var(--text-heading)' }}>Quick Actions</h3>
          <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => alert('API Key generated successfully!')}>
            <Lock size={16} /> Generate New API Key
          </button>
          <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => alert('Diagnostic report exported!')}>
            <FileText size={16} /> Export Audit Report
          </button>
          <button className="btn btn-secondary" style={{ justifyContent: 'flex-start', width: '100%' }} onClick={() => alert('Documentation portal opened!')}>
            <HelpCircle size={16} /> View Documentation
          </button>
        </div>
      </div>
    </div>
  );
}

// DashboardProjects is imported from ./components/DashboardViews.jsx

function DashboardApiKeys() {
  const [keys, setKeys] = useState([
    { id: 'key_1', name: 'Production Gateway Key', prefix: 'mf_live_9981...', created: 'Nov 12, 2026', lastUsed: '2 mins ago' },
    { id: 'key_2', name: 'Staging CI/CD Runner', prefix: 'mf_test_4412...', created: 'Dec 01, 2026', lastUsed: 'Yesterday' }
  ]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>API Keys & Credentials</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Secure tokens used for authenticating your SDK and REST pipeline calls.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setKeys([...keys, { id: 'key_' + Date.now(), name: 'New API Key', prefix: 'mf_live_' + Math.random().toString(36).substr(2, 6) + '...', created: 'Just now', lastUsed: 'Never' }])}>
          <Plus size={16} /> Generate Key
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {keys.map((k) => (
          <div key={k.id} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--text-heading)', marginBottom: '4px' }}>{k.name}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <code style={{ background: 'var(--bg-primary)', padding: '4px 8px', borderRadius: '6px', fontSize: '13px', color: 'var(--accent-primary)' }}>{k.prefix}</code>
                <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Created: {k.created}</span>
              </div>
            </div>
            <button onClick={() => setKeys(keys.filter(item => item.id !== k.id))} className="btn btn-secondary" style={{ color: 'var(--danger)' }}>
              <Trash2 size={16} /> Revoke
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DashboardLogs() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Audit Logs & Telemetry</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Real-time cryptographic audit trail for compliance and security monitoring.</p>
      </div>

      <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {[
          { time: '2026-12-28 07:15:22 UTC', event: 'PII Tokenization Rule Triggered', ip: '192.168.1.45', status: 'SUCCESS' },
          { time: '2026-12-28 06:42:10 UTC', event: 'Vault Zero-Knowledge Key Rotation', ip: '10.0.1.12', status: 'SUCCESS' },
          { time: '2026-12-28 05:11:04 UTC', event: 'API Authentication Token Issued', ip: '172.16.0.8', status: 'SUCCESS' },
          { time: '2026-12-27 22:30:19 UTC', event: 'Pipeline Config Updated', ip: '192.168.1.45', status: 'SUCCESS' }
        ].map((log, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: 'var(--bg-primary)', borderRadius: '10px', border: '1px solid var(--border-color)' }}>
            <div>
              <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-heading)' }}>{log.event}</div>
              <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{log.time} &bull; Origin IP: {log.ip}</div>
            </div>
            <span className="badge" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', color: 'var(--success)' }}>{log.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}



function DashboardSettings({ user }) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', maxWidth: '700px' }}>
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: 'var(--text-heading)' }}>Account Settings</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Update your personal details and organization preferences.</p>
      </div>

      {saved && (
        <div style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)', color: 'var(--success)', padding: '12px 16px', borderRadius: '8px', fontSize: '14px' }}>
          Settings updated successfully!
        </div>
      )}

      <form onSubmit={handleSave} style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '16px', padding: '32px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '6px' }}>Full Name</label>
          <input 
            type="text" 
            value={name} 
            onChange={(e) => setName(e.target.value)} 
            style={{ width: '100%', padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-main)', fontSize: '15px' }} 
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '6px' }}>Email Address</label>
          <input 
            type="email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            style={{ width: '100%', padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-main)', fontSize: '15px' }} 
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: '600', color: 'var(--text-heading)', marginBottom: '6px' }}>Current Plan</label>
          <input 
            type="text" 
            value={user.plan || 'Professional Team'} 
            disabled 
            style={{ width: '100%', padding: '12px 16px', background: 'var(--bg-primary)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-muted)', fontSize: '15px', cursor: 'not-allowed' }} 
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', padding: '12px 24px' }}>
          Save Changes
        </button>
      </form>
    </div>
  );
}
