'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';

const InteractiveBackground = dynamic(
  () => import('@/components/InteractiveBackground/InteractiveBackground'),
  { ssr: false },
);

/* ── Types ────────────────────────────────────────────────────────── */
type Tab = 'me' | 'projects' | 'skills' | 'experience' | 'contact';

/* ── Data ─────────────────────────────────────────────────────────── */
const PROJECTS = [
  {
    id: 1,
    name: 'Hotelogix Mobile',
    category: 'Flutter · Dart · BLoC · OCR',
    platforms: ['Android', 'iOS'],
    desc: 'Hotel management app used by 1000+ properties. Boosted check-in efficiency by 30% with OCR scanning, biometric login, and instant printing.',
    highlights: ['OCR & credit card scanning', 'Biometric authentication', '99.9% crash-free sessions', 'REST API + Play Store/App Store'],
    color: '#0A84FF',
    emoji: '🏨',
    url: 'https://play.google.com/store/apps/details?id=com.pocketpms.app',
  },
  {
    id: 2,
    name: 'Dwellspring',
    category: 'Flutter · BLoC · In-App Purchase',
    platforms: ['Android', 'iOS'],
    desc: 'Meditation & sleep app with a custom sound mixer — ambient audio, recorded sounds, offline playback, timers, and a multiplayer audio engine.',
    highlights: ['Custom ambient sound mixer', 'Offline playback & timers', 'Apple / Google IAP', 'Multiplayer audio engine'],
    color: '#AF52DE',
    emoji: '🧘',
    url: 'https://play.google.com/store/apps/details?id=com.dwell_spring.client',
  },
  {
    id: 3,
    name: 'Reel Media: Fan App',
    category: 'Flutter · BLoC · Stripe',
    platforms: ['Android', 'iOS'],
    desc: 'Fan engagement platform with event ticketing, Stripe payments, PDF generation, QR scanner, and biometric secure login.',
    highlights: ['Stripe payment integration', 'Dynamic PDF ticket generation', 'QR code scanner', 'BLoC state management'],
    color: '#FF3B30',
    emoji: '🎬',
    url: null,
  },
  {
    id: 4,
    name: 'Apex Predator Explorer',
    category: 'Swift · SwiftUI · MVVM',
    platforms: ['iOS'],
    desc: 'Native iOS app built with SwiftUI and MVVM. Features NavigationStack, search filtering, async JSON parsing via Codable, and polished animations.',
    highlights: ['Pure SwiftUI architecture', 'MVVM + ObservableObject', 'Async network fetch & Codable', 'Search filtering & animations'],
    color: '#FF9500',
    emoji: '🦅',
    url: null,
  },
];

const SKILLS = [
  {
    category: 'Mobile Development',
    icon: '📱',
    tags: ['Flutter', 'Dart', 'Swift', 'SwiftUI', 'BLoC', 'Provider', 'MVVM', 'Google ML Kit', 'FCM / APNs', 'Firebase Analytics', 'Clean Architecture', 'Performance Tuning'],
  },
  {
    category: 'Backend & APIs',
    icon: '🔧',
    tags: ['REST APIs', 'GraphQL', 'Firebase', 'SQLite', 'JSON Parsing'],
  },
  {
    category: 'Dev Tools',
    icon: '🛠️',
    tags: ['Android Studio', 'Xcode', 'Git', 'GitHub', 'Postman', 'Codemagic CI/CD'],
  },
  {
    category: 'Auth & Payments',
    icon: '🔐',
    tags: ['Firebase Auth', 'AWS Cognito', 'Stripe', 'Razorpay', 'Apple IAP', 'Play Billing'],
  },
  {
    category: 'AI / LLM Tools',
    icon: '🤖',
    tags: ['GitHub Copilot', 'LLM-assisted Development', 'Code Generation', 'AI Debugging'],
  },
];

const EXPERIENCE = [
  {
    role: 'Software Engineer — Flutter',
    company: 'Hotelogix',
    period: 'July 2024 – Present',
    current: true,
    bullets: [
      'Architected the Hotelogix Mobile app using Flutter with BLoC and MVVM patterns.',
      'Boosted check-in efficiency by 30% via OCR, card scanning, biometric login, and local printing — serving 1000+ hotels.',
      'Managed full Xcode build lifecycle: provisioning profiles, certificates, TestFlight, and APNs push notifications.',
      'Maintained 99.9% crash-free session rate in production.',
    ],
  },
  {
    role: 'Software Engineer — Flutter',
    company: 'Appinventiv Technologies',
    period: 'March 2021 – July 2024',
    current: false,
    bullets: [
      'Shipped 10+ production apps across E-Commerce, Social, and Utility domains — reducing time-to-market by 25%.',
      'Integrated Firebase, GraphQL, AWS Cognito, and Stripe payment gateways across multiple client projects.',
      'Contributed to apps reaching 50K+ downloads and 4.5+ average store ratings.',
    ],
  },
];

const STATS = [
  { value: '5+', label: 'Years Experience' },
  { value: '10+', label: 'Production Apps' },
  { value: '50K+', label: 'Downloads' },
  { value: '4.5★', label: 'Avg Rating' },
  { value: '99.9%', label: 'Crash-free' },
];

/* ── Animations ───────────────────────────────────────────────────── */
const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -16 },
  transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] },
};

/* ═══════════════════════════════════════════════════════════════════ */
export default function Portfolio() {
  const [activeTab, setActiveTab] = useState<Tab>('me');
  const [projectIndex, setProjectIndex] = useState(0);

  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'me', label: 'Me', icon: '😊' },
    { id: 'experience', label: 'Experience', icon: '💼' },
    { id: 'projects', label: 'Projects', icon: '🚀' },
    { id: 'skills', label: 'Skills', icon: '⚡' },
    { id: 'contact', label: 'Contact', icon: '👋' },
  ];

  return (
    <div style={{
      minHeight: '100dvh',
      background: 'var(--color-bg)',
      position: 'relative',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '24px 16px 16px',
    }}>

      {/* GPU fluid simulation — sits at z-index -1, never blocks clicks */}
      <InteractiveBackground />

      {/* ── Avatar + Name ─────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, position: 'relative', zIndex: 1 }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            overflow: 'hidden',
            background: '#fff',
            boxShadow: '0 2px 16px rgba(0,0,0,0.12)',
          }}
        >
          <Image src="/avatar.png" alt="Aman Ansari" width={72} height={72} style={{ objectFit: 'cover' }} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.4 }}
          style={{ textAlign: 'center' }}
        >
          <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', marginBottom: 4 }}>
            Hey, I'm Aman 👋
          </p>
          <h1 style={{ fontSize: 'clamp(2rem, 6vw, 3rem)', fontWeight: 800, letterSpacing: '-0.03em', lineHeight: 1.1, color: 'var(--color-text)' }}>
            Flutter &amp; iOS<br />Engineer
          </h1>
        </motion.div>
      </div>

      {/* ── Main Content Area ──────────────────────────────────── */}
      <div style={{ width: '100%', maxWidth: 680, flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px 0', position: 'relative', zIndex: 1 }}>
        <AnimatePresence mode="wait">

          {/* ── ME TAB ──────────────────────────────────────── */}
          {activeTab === 'me' && (
            <motion.div key="me" {...fadeUp}>
              {/* Bio summary */}
              <div style={{ background: 'var(--color-surface)', borderRadius: 20, padding: '24px', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <p style={{ fontSize: 16, lineHeight: 1.7, color: 'var(--color-text)' }}>
                  Flutter Developer with <strong>5+ years</strong> of experience building scalable cross-platform mobile apps using Flutter and Dart.
                  Proficient in BLoC, MVVM, Firebase, and REST APIs with a strong focus on performance and clean architecture.
                  Currently expanding expertise in native iOS with Swift & SwiftUI.
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                  {['Flutter', 'iOS Developer', 'BLoC', 'Swift', 'Firebase', 'Clean Code'].map(tag => (
                    <span key={tag} style={{
                      padding: '4px 12px', borderRadius: 99,
                      background: 'var(--color-bg)', color: 'var(--color-text)',
                      fontSize: 13, fontWeight: 500, border: '1px solid var(--color-border)',
                    }}>{tag}</span>
                  ))}
                </div>
              </div>

              {/* Stats row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
                {STATS.map(({ value, label }) => (
                  <div key={label} style={{
                    background: 'var(--color-surface)', borderRadius: 16, padding: '16px 8px',
                    textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                  }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: 'var(--color-accent)', letterSpacing: '-0.02em' }}>{value}</div>
                    <div style={{ fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 2, lineHeight: 1.3 }}>{label}</div>
                  </div>
                ))}
              </div>

              {/* Education */}
              <div style={{ background: 'var(--color-surface)', borderRadius: 20, padding: '20px 24px', marginTop: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                <p style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>Education</p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{ fontWeight: 700, fontSize: 15 }}>B.Tech — Integral University, Lucknow</p>
                    <p style={{ color: 'var(--color-text-secondary)', fontSize: 13, marginTop: 2 }}>2017 – 2021</p>
                  </div>
                  <span style={{ background: 'var(--color-accent-bg)', color: 'var(--color-accent)', fontWeight: 700, fontSize: 14, padding: '4px 12px', borderRadius: 8 }}>9.1 CGPA</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── EXPERIENCE TAB ──────────────────────────────── */}
          {activeTab === 'experience' && (
            <motion.div key="experience" {...fadeUp}>
              <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 20, letterSpacing: '-0.02em' }}>Work Experience</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {EXPERIENCE.map((job, i) => (
                  <div key={i} style={{
                    background: 'var(--color-surface)', borderRadius: 20, padding: '24px',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                    borderLeft: job.current ? '3px solid var(--color-accent)' : '3px solid var(--color-border)',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
                      <div>
                        <p style={{ fontWeight: 700, fontSize: 16 }}>{job.role}</p>
                        <p style={{ color: 'var(--color-accent)', fontWeight: 600, fontSize: 14, marginTop: 2 }}>{job.company}</p>
                      </div>
                      <span style={{
                        padding: '3px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600,
                        background: job.current ? 'var(--color-accent-bg)' : 'var(--color-bg)',
                        color: job.current ? 'var(--color-accent)' : 'var(--color-text-secondary)',
                        border: '1px solid var(--color-border)',
                      }}>
                        {job.current ? '🟢 ' : ''}{job.period}
                      </span>
                    </div>
                    <ul style={{ paddingLeft: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {job.bullets.map((b, j) => (
                        <li key={j} style={{ display: 'flex', gap: 10, fontSize: 14, color: 'var(--color-text)', lineHeight: 1.6 }}>
                          <span style={{ color: 'var(--color-accent)', marginTop: 2, flexShrink: 0 }}>→</span>
                          {b}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── PROJECTS TAB ────────────────────────────────── */}
          {activeTab === 'projects' && (
            <motion.div key="projects" {...fadeUp}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h2 style={{ fontSize: 26, fontWeight: 800, letterSpacing: '-0.02em' }}>My Projects</h2>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => setProjectIndex(Math.max(0, projectIndex - 1))}
                    disabled={projectIndex === 0}
                    style={{
                      width: 36, height: 36, borderRadius: '50%', border: '1px solid var(--color-border)',
                      background: 'var(--color-surface)', cursor: projectIndex === 0 ? 'default' : 'pointer',
                      opacity: projectIndex === 0 ? 0.4 : 1, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >←</button>
                  <button
                    onClick={() => setProjectIndex(Math.min(PROJECTS.length - 1, projectIndex + 1))}
                    disabled={projectIndex === PROJECTS.length - 1}
                    style={{
                      width: 36, height: 36, borderRadius: '50%', border: '1px solid var(--color-border)',
                      background: 'var(--color-surface)', cursor: projectIndex === PROJECTS.length - 1 ? 'default' : 'pointer',
                      opacity: projectIndex === PROJECTS.length - 1 ? 0.4 : 1, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}
                  >→</button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={projectIndex}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.25 }}
                >
                  {(() => {
                    const p = PROJECTS[projectIndex];
                    return (
                      <div style={{ background: 'var(--color-surface)', borderRadius: 24, overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                        {/* Top banner */}
                        <div style={{ background: p.color, padding: '28px 28px 24px', position: 'relative' }}>
                          <span style={{ fontSize: 48 }}>{p.emoji}</span>
                          <div style={{ marginTop: 12 }}>
                            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, fontWeight: 500 }}>{p.category}</p>
                            <h3 style={{ color: '#fff', fontSize: 24, fontWeight: 800, marginTop: 4, letterSpacing: '-0.02em' }}>{p.name}</h3>
                          </div>
                          <div style={{ display: 'flex', gap: 6, marginTop: 12 }}>
                            {p.platforms.map(pl => (
                              <span key={pl} style={{ background: 'rgba(255,255,255,0.2)', color: '#fff', fontSize: 12, fontWeight: 600, padding: '2px 10px', borderRadius: 99 }}>{pl}</span>
                            ))}
                          </div>
                        </div>

                        {/* Body */}
                        <div style={{ padding: '24px 28px' }}>
                          <p style={{ fontSize: 15, lineHeight: 1.7, color: 'var(--color-text)', marginBottom: 20 }}>{p.desc}</p>

                          <p style={{ fontSize: 12, fontWeight: 700, color: 'var(--color-text-muted)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>Key Features</p>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                            {p.highlights.map(h => (
                              <span key={h} style={{
                                background: 'var(--color-tag-bg)', color: 'var(--color-tag-text)',
                                fontSize: 13, fontWeight: 500, padding: '5px 12px', borderRadius: 8,
                              }}>{h}</span>
                            ))}
                          </div>

                          {p.url && (
                            <a href={p.url} target="_blank" rel="noopener noreferrer" style={{
                              display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 20,
                              color: 'var(--color-accent)', fontWeight: 600, fontSize: 14, textDecoration: 'none',
                            }}>
                              View on Play Store →
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })()}
                </motion.div>
              </AnimatePresence>

              {/* Dot indicators */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginTop: 16 }}>
                {PROJECTS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setProjectIndex(i)}
                    style={{
                      width: projectIndex === i ? 20 : 6,
                      height: 6, borderRadius: 3, border: 'none', cursor: 'pointer',
                      background: projectIndex === i ? 'var(--color-accent)' : 'var(--color-border)',
                      transition: 'all 0.25s ease',
                    }}
                  />
                ))}
              </div>
            </motion.div>
          )}

          {/* ── SKILLS TAB ──────────────────────────────────── */}
          {activeTab === 'skills' && (
            <motion.div key="skills" {...fadeUp}>
              <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 20, letterSpacing: '-0.02em' }}>Skills & Expertise</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {SKILLS.map(({ category, icon, tags }) => (
                  <div key={category} style={{ background: 'var(--color-surface)', borderRadius: 20, padding: '20px 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}>
                    <p style={{ fontWeight: 700, fontSize: 15, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span>{icon}</span>{category}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {tags.map(tag => (
                        <span key={tag} style={{
                          background: 'var(--color-tag-bg)', color: 'var(--color-tag-text)',
                          fontSize: 13, fontWeight: 500, padding: '5px 12px', borderRadius: 8,
                        }}>{tag}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* ── CONTACT TAB ─────────────────────────────────── */}
          {activeTab === 'contact' && (
            <motion.div key="contact" {...fadeUp}>
              <h2 style={{ fontSize: 26, fontWeight: 800, marginBottom: 8, letterSpacing: '-0.02em' }}>Let's connect 👋</h2>
              <p style={{ fontSize: 15, color: 'var(--color-text-secondary)', marginBottom: 24 }}>
                Open to new opportunities, collaborations, or just a good chat about Flutter & iOS.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { icon: '📧', label: 'Email', value: 'mdaman5797@gmail.com', href: 'mailto:mdaman5797@gmail.com' },
                  { icon: '📱', label: 'Phone', value: '+91 8887591126', href: 'tel:+918887591126' },
                  { icon: '🐙', label: 'GitHub', value: 'github.com/Aman5797', href: 'https://github.com/Aman5797' },
                  { icon: '💼', label: 'LinkedIn', value: 'linkedin.com/in/mdamanansari', href: 'https://linkedin.com/in/mdamanansari' },
                ].map(({ icon, label, value, href }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      background: 'var(--color-surface)', borderRadius: 16, padding: '16px 20px',
                      textDecoration: 'none', color: 'var(--color-text)',
                      boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
                      transition: 'transform 0.15s ease, box-shadow 0.15s ease',
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                      (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.transform = 'translateY(0)';
                      (e.currentTarget as HTMLElement).style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)';
                    }}
                  >
                    <span style={{ fontSize: 24, flexShrink: 0 }}>{icon}</span>
                    <div>
                      <p style={{ fontSize: 12, color: 'var(--color-text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</p>
                      <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-accent)', marginTop: 2 }}>{value}</p>
                    </div>
                    <span style={{ marginLeft: 'auto', color: 'var(--color-text-muted)', fontSize: 18 }}>→</span>
                  </a>
                ))}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ── Bottom Tab Bar ─────────────────────────────────────── */}
      <div style={{ position: 'relative', zIndex: 1,
        background: 'rgba(255,255,255,0.85)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        borderRadius: 24,
        padding: '8px',
        display: 'flex',
        gap: 4,
        boxShadow: '0 2px 24px rgba(0,0,0,0.1)',
        border: '1px solid rgba(255,255,255,0.9)',
      }}>
        {tabs.map(tab => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '10px 18px', borderRadius: 18, border: 'none', cursor: 'pointer',
                background: isActive ? 'var(--color-surface)' : 'transparent',
                color: isActive ? 'var(--color-text)' : 'var(--color-text-secondary)',
                transition: 'all 0.2s ease',
                boxShadow: isActive ? '0 1px 8px rgba(0,0,0,0.08)' : 'none',
              }}
            >
              <span style={{ fontSize: 20 }}>{tab.icon}</span>
              <span style={{ fontSize: 11, fontWeight: 600 }}>{tab.label}</span>
            </button>
          );
        })}
      </div>

    </div>
  );
}
