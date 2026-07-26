import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Terminal, Cpu, Coffee, GitBranch, Database, Brain, Bot,
  MessageCircle, Users, Award, Puzzle, RefreshCw, Clock,
  Zap, Lightbulb, Sparkles, Heart, Code2, ExternalLink,
  FileCode2, Palette, ChevronLeft, ChevronRight, FileText, Sun, Moon,
} from 'lucide-react'
import profilePic from './assets/profile.png'
import aboutPhoto from './assets/about-photo.png'
import certMlAi from './assets/certificates/cert-ml-ai.png'
import certCyber from './assets/certificates/cert-cyber.png'
import certFestronix from './assets/certificates/cert-festronix.png'
import certHackwell from './assets/certificates/cert-hackwell.png'
import certEnglish from './assets/certificates/cert-english.png'
// Offer letter PDF lives in the public folder, so it's referenced by path directly
// (no import needed) — see src/assets note below if you'd rather import it instead.

import { createContext, useContext } from 'react'

const ThemeContext = createContext('dark')

// Fixed set of stars so they don't re-randomize on every render
const STARS = Array.from({ length: 120 }, (_, i) => ({
  id: i,
  top: Math.random() * 100,
  left: Math.random() * 100,
  size: Math.random() * 2 + 0.5,
  delay: Math.random() * 4,
  duration: Math.random() * 3 + 2,
}))

function NightSky({ theme }) {
  const contextTheme = useContext(ThemeContext)
  const isLight = (theme ?? contextTheme) === 'light'
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute -inset-y-1/4 -left-1/4 w-[150%] h-[150%] blur-3xl"
        style={{
          opacity: isLight ? 0.35 : 0.2,
          background: isLight
            ? 'linear-gradient(115deg, transparent 30%, rgba(59,130,246,0.25) 45%, rgba(139,92,246,0.3) 50%, rgba(59,130,246,0.25) 55%, transparent 70%)'
            : 'linear-gradient(115deg, transparent 30%, rgba(96,165,250,0.25) 45%, rgba(167,139,250,0.3) 50%, rgba(96,165,250,0.25) 55%, transparent 70%)',
        }}
      />
      {STARS.map((star) => (
        <span
          key={star.id}
          className={`absolute rounded-full ${isLight ? 'bg-sky-500' : 'bg-white'}`}
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: isLight ? 0.6 : 0.8,
            animation: `twinkle ${star.duration}s ease-in-out ${star.delay}s infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.15; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  )
}

// Shared background wrapper for every section: black base + blue-violet glow + stars
function SectionBg({ id, children, className = '', contentClassName = '' }) {
  const theme = useContext(ThemeContext)
  const bg = theme === 'light' ? 'bg-white' : 'bg-black'
  return (
    <section id={id} className={`relative ${bg} overflow-hidden transition-colors duration-500 ${className}`}>
      <NightSky />
      <div className={`relative z-10 ${contentClassName}`}>{children}</div>
    </section>
  )
}

// Types out `text` one character at a time. Only runs while `active` is true,
// so multiple instances can be chained together via the onDone callback.
function TypeWriter({ text, speed = 45, active, onDone, className = '', showCursor = true }) {
  const [displayed, setDisplayed] = useState('')

  useEffect(() => {
    if (!active) return
    if (displayed.length >= text.length) {
      onDone && onDone()
      return
    }
    const timer = setTimeout(() => {
      setDisplayed(text.slice(0, displayed.length + 1))
    }, speed)
    return () => clearTimeout(timer)
  }, [active, displayed, text, speed, onDone])

  const isTyping = active && displayed.length < text.length

  return (
    <span className={className}>
      {displayed}
      {showCursor && isTyping && (
        <span className="inline-block w-[2px] h-[1em] bg-current ml-0.5 align-middle animate-pulse" />
      )}
    </span>
  )
}

// Small bluish-violet sparkle used in the cursor trail
function StarIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="star-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#bfdbfe" />
          <stop offset="100%" stopColor="#ddd6fe" />
        </linearGradient>
      </defs>
      <path
        d="M12 0 C12.5 6.5 13.5 9.5 12 12 C13.5 14.5 12.5 17.5 12 24 C11.5 17.5 10.5 14.5 12 12 C10.5 9.5 11.5 6.5 12 0Z"
        fill="url(#star-grad)"
      />
      <path
        d="M0 12 C6.5 11.5 9.5 10.5 12 12 C14.5 10.5 17.5 11.5 24 12 C17.5 12.5 14.5 13.5 12 12 C9.5 13.5 6.5 12.5 0 12Z"
        fill="url(#star-grad)"
        opacity="0.9"
      />
    </svg>
  )
}

// Spawns a little shiny star wherever the cursor moves, then fades it out
function CursorTrail() {
  const [particles, setParticles] = useState([])
  const idRef = useRef(0)
  const lastSpawnRef = useRef(0)

  useEffect(() => {
    function handleMove(e) {
      const now = Date.now()
      if (now - lastSpawnRef.current < 90) return // throttle so it doesn't spawn on every pixel
      lastSpawnRef.current = now

      const id = idRef.current++
      const particle = {
        id,
        x: e.clientX,
        y: e.clientY,
        rotate: Math.random() * 40 - 20,
        drift: Math.random() * 24 - 12,
        scale: 0.7 + Math.random() * 0.6,
      }
      setParticles((prev) => [...prev, particle])

      setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id))
      }, 850)
    }

    window.addEventListener('mousemove', handleMove)
    return () => window.removeEventListener('mousemove', handleMove)
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999]">
      <AnimatePresence>
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute"
            style={{ left: p.x, top: p.y }}
            initial={{ opacity: 0, scale: 0, x: -10, y: -10, rotate: p.rotate }}
            animate={{ opacity: 1, scale: p.scale, x: p.drift, y: -34, rotate: p.rotate + 25 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
          >
            <StarIcon className="w-5 h-5 drop-shadow-[0_0_10px_rgba(147,197,253,0.9)]" />
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

// A vertical photo frame hanging from a rope, swinging like a real pendulum
// around its top anchor point. It sways gently on its own, and swings wider
// for a moment when clicked.
function HangingPhoto({ src }) {
  const [isSwinging, setIsSwinging] = useState(false)

  return (
    <div className="flex flex-col items-center pt-2 md:pt-4">
      <motion.div
        className="flex flex-col items-center cursor-pointer select-none origin-top"
        animate={
          isSwinging
            ? { rotate: [0, 16, -12, 8, -5, 3, -1, 0], y: [0, -14, 6, -8, 3, -2, 0] }
            : { rotate: [-3, 3, -3], y: [0, -8, 0] }
        }
        transition={
          isSwinging
            ? { duration: 1.5, ease: 'easeInOut' }
            : { duration: 3, repeat: Infinity, ease: 'easeInOut' }
        }
        onAnimationComplete={() => {
          if (isSwinging) setIsSwinging(false)
        }}
        onClick={() => setIsSwinging(true)}
        title="Click me!"
      >
        <div
          className="w-2 h-40 md:h-48 rounded-full blur-[6px] opacity-80"
          style={{ background: 'linear-gradient(to bottom, #a78bfa, #60a5fa80, transparent)' }}
        />
        <div className="w-3 h-3 rounded-full border-2 border-violet-300 -mt-1 mb-1 bg-black" />
        <div className="w-36 h-52 md:w-44 md:h-64 rounded-lg border-4 border-violet-400/70 overflow-hidden shadow-[0_0_25px_rgba(139,92,246,0.35)]">
          <img src={src} alt="Sweety Carolin E" className="w-full h-full object-cover" />
        </div>
      </motion.div>
    </div>
  )
}

// Reusable gradient heading
function GradientHeading({ children, className = '' }) {
  return (
    <h2
      className={`font-bold bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent ${className}`}
    >
      {children}
    </h2>
  )
}

// Sticky nav so visitors aren't scrolling blind
function NavBar() {
  const links = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Core Skills', href: '#skills' },
    { label: 'Soft Skills', href: '#soft-skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Experience', href: '#experience' },
    { label: 'Certifications', href: '#certifications' },
    { label: 'Contact', href: '#contact' },
  ]

  return (
    <nav className="sticky top-0 z-40 bg-black/80 backdrop-blur border-b border-violet-900">
      <div className="max-w-5xl mx-auto px-6 py-3 flex flex-wrap justify-center gap-6">
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="text-sm font-medium text-violet-200 hover:text-sky-400 transition"
          >
            {link.label}
          </a>
        ))}
      </div>
    </nav>
  )
}

// Counts up from 0 to `target` once it scrolls into view
function AnimatedCounter({ target, suffix = '+', duration = 1.6, className = '' }) {
  const [count, setCount] = useState(0)
  const hasAnimated = useRef(false)

  return (
    <motion.span
      className={className}
      onViewportEnter={() => {
        if (hasAnimated.current) return
        hasAnimated.current = true
        const start = performance.now()
        function tick(now) {
          const progress = Math.min((now - start) / (duration * 1000), 1)
          const eased = 1 - Math.pow(1 - progress, 3)
          setCount(Math.floor(eased * target))
          if (progress < 1) requestAnimationFrame(tick)
          else setCount(target)
        }
        requestAnimationFrame(tick)
      }}
      viewport={{ once: true, amount: 0.6 }}
    >
      {count}
      {suffix}
    </motion.span>
  )
}

// A single big icon tile: zooms in and reveals its name underneath on hover
function SkillIconCard({ icon: Icon, name }) {
  return (
    <motion.div
      variants={emergeItem}
      whileHover={{ scale: 1.18, y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 16 }}
      className="group flex flex-col items-center justify-center gap-3 bg-black border border-violet-800 hover:border-sky-400 rounded-2xl p-6 w-32 h-32 md:w-36 md:h-36 cursor-pointer"
    >
      <Icon className="w-12 h-12 md:w-14 md:h-14 text-violet-300 group-hover:text-sky-400 transition" />
      <span className="text-xs md:text-sm font-medium text-gray-400 opacity-0 group-hover:opacity-100 transition text-center">
        {name}
      </span>
    </motion.div>
  )
}

// Animation variants for content that should emerge one piece after another
const emergeContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
}
const emergeItem = {
  hidden: { opacity: 0, y: 26, filter: 'blur(4px)' },
  visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.6, ease: 'easeOut' } },
}

const CORE_SKILL_GROUPS = [
  {
    category: 'Programming',
    skills: [
      { name: 'Python', icon: Terminal },
      { name: 'C', icon: Cpu },
      { name: 'Java', icon: Coffee },
      { name: 'SQL', icon: Database },
    ],
  },
  {
    category: 'Tools',
    skills: [
      { name: 'GitHub', icon: Code2 },
      { name: 'VS Code', icon: FileCode2 },
      { name: 'Canva', icon: Palette },
    ],
  },
  {
    category: 'Concepts',
    skills: [
      { name: 'DSA', icon: GitBranch },
      { name: 'Artificial Intelligence', icon: Bot },
      { name: 'Machine Learning', icon: Brain },
    ],
  },
]

const SOFT_SKILLS = [
  { name: 'Communication', icon: MessageCircle, level: 90 },
  { name: 'Leadership', icon: Award, level: 85 },
  { name: 'Teamwork', icon: Users, level: 92 },
  { name: 'Problem Solving', icon: Puzzle, level: 88 },
  { name: 'Adaptability', icon: RefreshCw, level: 87 },
  { name: 'Quick Learner', icon: Zap, level: 93 },
  { name: 'Time Management', icon: Clock, level: 84 },
  { name: 'Critical Thinking', icon: Lightbulb, level: 89 },
  { name: 'Creativity', icon: Sparkles, level: 91 },
  { name: 'Emotional Intelligence', icon: Heart, level: 86 },
]

const PROJECTS = [
  {
    title: 'DialectIQ',
    link: 'https://github.com/sweetycarolin00/dialectiq',
    description:
      'An AI-powered multilingual communication platform that uses speech recognition and NLP to convert spoken language into text and enable intelligent conversations. Integrates an AI chatbot for context-aware responses, helping bridge language and dialect barriers.',
    tags: ['Python', 'Flask', 'NLP', 'Speech Recognition'],
  },
]

// A card showing one soft skill: icon + name + animated progress bar
function SoftSkillCard({ icon: Icon, name, level }) {
  return (
    <motion.div
      variants={emergeItem}
      whileHover={{ y: -4 }}
      className="bg-black border border-violet-800 hover:border-sky-400 transition rounded-2xl p-5 text-left"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-violet-950/60 border border-violet-800 flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-sky-400" />
        </div>
        <span className="font-medium text-white text-sm md:text-base">{name}</span>
      </div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs text-gray-500">Proficiency</span>
        <span className="text-xs font-semibold text-violet-300">{level}%</span>
      </div>
      <div className="w-full h-2 bg-violet-950/60 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-sky-400 to-violet-400 rounded-full"
          initial={{ width: 0 }}
          whileInView={{ width: `${level}%` }}
          viewport={{ once: true, amount: 0.8 }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
    </motion.div>
  )
}

const CERTIFICATIONS = [
  {
    title: "Paper Presentation — Festronix'2k25",
    org: 'National-level symposium at Ramakrishna College of Engineering, Trichy',
    image: certFestronix,
  },
  {
    title: 'Cyber Security & Ethical Hacking Workshop',
    org: "Conducted by Ditto Security, part of Vortex '26 — NIT Trichy",
    image: certCyber,
  },
  {
    title: 'Foundational Course on Applied ML and AI',
    org: 'Offered by CII Centre for AI — NCVET recognized certification',
    image: certMlAi,
  },
  {
    title: 'General English Course',
    org: '3-month course (listening, speaking, reading, writing) — Triumph Hub, Trichy',
    image: certEnglish,
  },
  {
    title: 'Hackwell 2026',
    org: 'Participation — Dept. of AI & Data Science, Saranathan College of Engineering',
    image: certHackwell,
  },
]

// Shows 3 fixed-size vertical cards at a time, with left/right arrows below
// to move through the full list. Hovering a card enlarges it slightly.
function CertificationsCarousel({ items }) {
  const [start, setStart] = useState(0)
  const visible = items.slice(start, start + 3)
  const canPrev = start > 0
  const canNext = start + 3 < items.length

  return (
    <div>
      <div className="flex flex-wrap justify-center gap-6 mb-8">
        {visible.map((cert) => (
          <motion.div
            key={cert.title}
            whileHover={{ scale: 1.06, y: -6 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            className="w-56 h-80 md:w-64 md:h-96 bg-black border border-violet-800 hover:border-sky-400 rounded-2xl p-5 flex flex-col"
          >
            <h3 className="text-center font-semibold text-white text-sm md:text-base mb-4">
              {cert.title}
            </h3>
            <p className="text-gray-400 text-xs md:text-sm leading-relaxed flex-1 text-center">
              {cert.org}
            </p>
            <a
              href={cert.image}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 text-xs md:text-sm font-medium text-sky-400 hover:text-white transition text-center border border-sky-800 hover:border-sky-400 rounded-full py-2"
            >
              View Certificate
            </a>
          </motion.div>
        ))}
      </div>

      <div className="flex justify-center gap-6">
        <button
          onClick={() => setStart((s) => Math.max(0, s - 1))}
          disabled={!canPrev}
          className="w-11 h-11 rounded-full bg-black border border-violet-800 disabled:opacity-30 disabled:cursor-not-allowed hover:border-sky-400 transition flex items-center justify-center"
        >
          <ChevronLeft className="w-5 h-5 text-violet-200" />
        </button>
        <button
          onClick={() => setStart((s) => Math.min(items.length - 3, s + 1))}
          disabled={!canNext}
          className="w-11 h-11 rounded-full bg-black border border-violet-800 disabled:opacity-30 disabled:cursor-not-allowed hover:border-sky-400 transition flex items-center justify-center"
        >
          <ChevronRight className="w-5 h-5 text-violet-200" />
        </button>
      </div>
    </div>
  )
}

// A project card linking out to its GitHub repository
function ProjectCard({ title, link, description, tags }) {
  return (
    <motion.a
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      variants={emergeItem}
      whileHover={{ y: -6 }}
      className="group block bg-black border border-violet-800 hover:border-sky-400 rounded-2xl p-6 md:p-8 text-left transition"
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Code2 className="w-5 h-5 text-violet-300 group-hover:text-sky-400 transition" />
          <h3 className="text-xl font-semibold text-white">{title}</h3>
        </div>
        <ExternalLink className="w-4 h-4 text-gray-500 group-hover:text-sky-400 transition" />
      </div>
      <p className="text-gray-400 text-sm leading-relaxed mb-4">{description}</p>
      <div className="flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="text-xs font-medium text-violet-200 bg-violet-950/60 border border-violet-800 px-3 py-1 rounded-full"
          >
            {tag}
          </span>
        ))}
      </div>
    </motion.a>
  )
}

// Collaboration form — submits via Formspree so messages land in your inbox
// without needing your own backend. Replace FORMSPREE_ENDPOINT below with
// your real endpoint from formspree.io.
const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xpqvovqq'

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState('idle') // idle | sending | success | error

  async function handleSubmit(e) {
    e.preventDefault()
    setStatus('sending')
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: new FormData(e.target),
      })
      if (res.ok) {
        setStatus('success')
        setForm({ name: '', email: '', message: '' })
      } else {
        setStatus('error')
      }
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="text-left">
      <GradientHeading className="text-3xl md:text-4xl mb-2">Got an idea? Let's make it real.</GradientHeading>
      <p className="text-gray-400 mb-6 text-sm md:text-base">
        Send a message and I'll get back to you by email.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          name="name"
          placeholder="Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full bg-black border border-violet-800 focus:border-sky-400 outline-none rounded-lg px-4 py-3 text-white placeholder-gray-500 transition"
        />
        <input
          type="email"
          name="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="w-full bg-black border border-violet-800 focus:border-sky-400 outline-none rounded-lg px-4 py-3 text-white placeholder-gray-500 transition"
        />
        <textarea
          name="message"
          placeholder="Message"
          required
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full bg-black border border-violet-800 focus:border-sky-400 outline-none rounded-lg px-4 py-3 text-white placeholder-gray-500 transition resize-none"
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="bg-gradient-to-r from-sky-500 to-violet-500 hover:opacity-90 transition px-6 py-3 rounded-full font-medium text-white disabled:opacity-50"
        >
          {status === 'sending' ? 'Sending...' : 'Send Message'}
        </button>

        {status === 'success' && (
          <p className="text-sky-400 text-sm mt-2">Message sent — thank you! I'll reply by email soon.</p>
        )}
        {status === 'error' && (
          <p className="text-red-400 text-sm mt-2">Something went wrong. Please try again or email me directly.</p>
        )}
      </form>
    </div>
  )
}

function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [heroStep, setHeroStep] = useState(0)
  const [theme, setTheme] = useState('dark')
  const isLight = theme === 'light'

  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000)
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!showSplash) {
      const timer = setTimeout(() => setHeroStep(1), 200)
      return () => clearTimeout(timer)
    }
  }, [showSplash])

  return (
    <ThemeContext.Provider value={theme}>
      <div className={isLight ? 'theme-light' : ''}>
      <style>{`
        .theme-light .bg-black { background-color: #ffffff !important; }
        .theme-light .text-white { color: #1e1b4b !important; }
        .theme-light .text-gray-300 { color: #334155 !important; }
        .theme-light .text-gray-400 { color: #475569 !important; }
        .theme-light .text-gray-500 { color: #64748b !important; }
        .theme-light .text-gray-600 { color: #475569 !important; }
        .theme-light .text-violet-200 { color: #6d28d9 !important; }
        .theme-light .text-violet-300 { color: #7c3aed !important; }
        .theme-light .border-violet-800 { border-color: #ddd6fe !important; }
        .theme-light .border-violet-900 { border-color: #ede9fe !important; }
        .theme-light .bg-black\\/80 { background-color: rgba(255,255,255,0.85) !important; }
        .theme-light .bg-violet-950\\/60 { background-color: #ede9fe !important; }
        .theme-light .border-violet-800\\/60 { border-color: #ddd6fe !important; }
        .theme-light input, .theme-light textarea { color: #1e1b4b !important; }
        .theme-light input::placeholder, .theme-light textarea::placeholder { color: #94a3b8 !important; }
      `}</style>

      <CursorTrail />

      {/* Theme toggle */}
      <button
        onClick={() => setTheme(isLight ? 'dark' : 'light')}
        aria-label="Toggle day/night mode"
        className="fixed top-4 right-4 z-[60] w-11 h-11 rounded-full bg-black/80 border border-violet-800 backdrop-blur flex items-center justify-center hover:border-sky-400 transition"
      >
        {isLight ? (
          <Moon className="w-5 h-5 text-violet-700" />
        ) : (
          <Sun className="w-5 h-5 text-sky-400" />
        )}
      </button>

      {/* Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <div className="fixed inset-0 z-50 overflow-hidden bg-black">
            <NightSky />

            <div className="absolute inset-0 flex items-center justify-center z-10">
              <motion.h1
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="text-3xl md:text-6xl font-bold bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent tracking-wide whitespace-nowrap"
              >
                Sweety's Portfolio
              </motion.h1>
            </div>

            <motion.div
              className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-br from-black via-indigo-950 to-black"
              initial={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 1, ease: 'easeInOut', delay: 0.6 }}
            />
            <motion.div
              className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-bl from-black via-indigo-950 to-black"
              initial={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 1, ease: 'easeInOut', delay: 0.6 }}
            />
          </div>
        )}
      </AnimatePresence>

      <NavBar />

      {/* Hero Section */}
      <SectionBg
        id="home"
        className="min-h-screen text-white"
        contentClassName="flex flex-col md:flex-row items-center min-h-screen w-full"
      >
        <div className="order-1 w-full md:w-3/5 h-96 md:h-screen flex items-end justify-center shrink-0">
          <img
            src={profilePic}
            alt="Sweety Carolin E"
            className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_-10px_50px_rgba(139,92,246,0.35)]"
          />
        </div>

        <div className="order-2 w-full md:w-2/5 text-center md:text-left max-w-lg px-6 md:pl-4 md:pr-10 py-10 md:py-0 mx-auto md:mx-0">
          <p className="text-sky-400 font-semibold mb-2 text-lg md:text-xl min-h-6">
            <TypeWriter text="Hi, I'm" speed={70} active={heroStep >= 1} onDone={() => setHeroStep(2)} />
          </p>
          <GradientHeading className="text-5xl md:text-7xl mb-3 leading-tight">
            <TypeWriter text="Sweety Carolin E" speed={60} active={heroStep >= 2} onDone={() => setHeroStep(3)} />
          </GradientHeading>
          <h2 className="text-2xl md:text-3xl text-violet-200 mb-5 min-h-8">
            <TypeWriter text="Aspiring AI Engineer" speed={55} active={heroStep >= 3} onDone={() => setHeroStep(4)} />
          </h2>
          <p className="text-gray-400 text-lg mb-6 min-h-24">
            <TypeWriter
              text="Currently exploring Machine Learning, Data Science, and Software Development. Passionate about building AI solutions that solve real-world problems."
              speed={14}
              active={heroStep >= 4}
              onDone={() => setHeroStep(5)}
            />
          </p>
          <motion.div
            className="flex gap-4 justify-center md:justify-start"
            initial={{ opacity: 0, y: 10 }}
            animate={heroStep >= 5 ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
            transition={{ duration: 0.5 }}
          >
            <a
              href="#skills"
              className="bg-gradient-to-r from-sky-500 to-violet-500 hover:opacity-90 transition px-6 py-2 rounded-full font-medium text-white text-center"
            >
              View My Work
            </a>
            <a
              href="#contact"
              className="border border-violet-400 hover:border-white transition px-6 py-2 rounded-full font-medium text-white text-center"
            >
              Contact Me
            </a>
          </motion.div>
        </div>
      </SectionBg>

      {/* About Section */}
      <SectionBg
        id="about"
        className="min-h-screen py-16 px-6 text-white flex items-center"
        contentClassName="w-full"
      >
        <motion.div
          className="max-w-6xl mx-auto flex flex-col md:flex-row items-start gap-10 w-full"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={emergeContainer}
        >
          <div className="order-1 w-full md:w-3/5 text-left">
            <motion.div variants={emergeItem}>
              <GradientHeading className="text-4xl md:text-5xl mb-6 text-left">About Me</GradientHeading>
            </motion.div>

            <motion.div variants={emergeItem} className="text-gray-300 text-base md:text-lg leading-relaxed mb-10 space-y-4">
              <p>
                Hello, I'm a 2nd year Artificial Intelligence and Data Science student with a
                strong interest in building AI-driven solutions that create real-world impact.
                I enjoy exploring machine learning, computer vision, and data analytics while
                continuously improving my technical and problem-solving skills. I love working
                on innovative projects that combine technology with meaningful applications.
                I believe technology should not only be intelligent but also accessible and
                beneficial to society.
              </p>
              <p>
                Beyond academics, I enjoy designing creative presentations, learning new
                technologies, and collaborating with teams to turn ideas into practical
                solutions. I'm always eager to learn, take on new challenges, and grow as an
                AI professional.
              </p>
            </motion.div>

            <motion.div
              variants={emergeItem}
              className="grid grid-cols-2 sm:grid-cols-4 gap-6 md:gap-8 text-left"
            >
              {[
                { label: 'Projects Completed', value: 1 },
                { label: 'LeetCode Solved', value: 25 },
                { label: 'Technologies Mastered', value: 5 },
                { label: 'Soft Skills', value: 10 },
              ].map((stat) => (
                <div key={stat.label}>
                  <AnimatedCounter
                    target={stat.value}
                    className="block text-3xl md:text-5xl font-bold bg-gradient-to-r from-sky-400 via-indigo-400 to-violet-400 bg-clip-text text-transparent mb-1"
                  />
                  <p className="text-gray-400 text-xs md:text-sm">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div
            className="order-2 w-full md:w-2/5 flex justify-center md:justify-end"
            initial={{ x: 140, y: -280, opacity: 0, rotate: -18 }}
            whileInView={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ type: 'spring', bounce: 0.55, duration: 1.3 }}
          >
            <HangingPhoto src={aboutPhoto} />
          </motion.div>
        </motion.div>
      </SectionBg>

      {/* Core Skills Section */}
      <SectionBg id="skills" className="min-h-screen flex items-center justify-center py-20 px-6 text-white">
        <motion.div
          className="max-w-4xl mx-auto text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={emergeContainer}
        >
          <motion.div variants={emergeItem}>
            <GradientHeading className="text-4xl md:text-5xl mb-14">Core Skills</GradientHeading>
          </motion.div>
          <div className="space-y-12">
            {CORE_SKILL_GROUPS.map((group) => (
              <motion.div key={group.category} variants={emergeItem}>
                <h3 className="text-lg md:text-xl font-semibold text-violet-300 mb-6 tracking-wide uppercase">
                  {group.category}
                </h3>
                <div className="flex flex-wrap justify-center gap-6">
                  {group.skills.map((skill) => (
                    <SkillIconCard key={skill.name} icon={skill.icon} name={skill.name} />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </SectionBg>

      {/* Soft Skills Section — grid of cards with icon + progress bar */}
      <SectionBg id="soft-skills" className="min-h-screen flex items-center justify-center py-20 px-6 text-white">
        <motion.div
          className="max-w-4xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={emergeContainer}
        >
          <motion.div variants={emergeItem}>
            <GradientHeading className="text-4xl md:text-5xl mb-12 text-center">Soft Skills</GradientHeading>
          </motion.div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {SOFT_SKILLS.map((skill) => (
              <SoftSkillCard key={skill.name} icon={skill.icon} name={skill.name} level={skill.level} />
            ))}
          </div>
        </motion.div>
      </SectionBg>

      {/* Projects Section */}
      <SectionBg id="projects" className="min-h-screen flex items-center justify-center py-20 px-6 text-white">
        <motion.div
          className="max-w-3xl mx-auto w-full"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={emergeContainer}
        >
          <motion.div variants={emergeItem}>
            <GradientHeading className="text-4xl md:text-5xl mb-10 text-center">Projects</GradientHeading>
          </motion.div>
          <div className="space-y-6">
            {PROJECTS.map((project) => (
              <ProjectCard key={project.title} {...project} />
            ))}
          </div>
        </motion.div>
      </SectionBg>

      {/* Experience Section */}
      <SectionBg id="experience" className="min-h-screen flex items-center justify-center py-20 px-6 text-white">
        <div className="max-w-3xl mx-auto">
          <GradientHeading className="text-4xl md:text-5xl mb-10 text-center">Experience</GradientHeading>
          <div className="bg-black border border-violet-800 rounded-xl p-6">
            <p className="text-sky-400 text-sm font-medium mb-1">Ongoing</p>
            <h3 className="text-xl font-semibold mb-1 text-white">Machine Learning with Python — Intern</h3>
            <p className="text-violet-200 mb-3">Shiksha Vertex</p>
            <p className="text-gray-400 text-sm leading-relaxed mb-5">
              A 2 month internship by ShikshaVertex focused on applying Python and
              machine learning concepts to real-world problem statements and working
              with ML libraries and workflows.
            </p>
            <a
              href={`${import.meta.env.BASE_URL}offer-letter.pdf`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-xs md:text-sm font-medium text-sky-400 hover:text-white transition border border-sky-800 hover:border-sky-400 rounded-full px-4 py-2"
            >
              <FileText className="w-4 h-4" />
              View Offer Letter
            </a>
          </div>
        </div>
      </SectionBg>

      {/* Certifications Section */}
      <SectionBg id="certifications" className="min-h-screen flex items-center justify-center py-20 px-6 text-white">
        <motion.div
          className="max-w-4xl mx-auto w-full"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={emergeContainer}
        >
          <motion.div variants={emergeItem}>
            <GradientHeading className="text-4xl md:text-5xl mb-12 text-center">Certifications & Workshops</GradientHeading>
          </motion.div>
          <CertificationsCarousel items={CERTIFICATIONS} />
        </motion.div>
      </SectionBg>

      {/* Contact Section */}
      <SectionBg id="contact" className="min-h-screen flex items-center justify-center py-20 px-6 text-white">
        <div className="max-w-2xl mx-auto w-full">
          <ContactForm />

          <div className="mt-16 text-center">
            <GradientHeading className="text-3xl md:text-4xl mb-6">Turning ideas into impact</GradientHeading>
            <p className="text-gray-400 mb-8">
              Open to AI Engineering, ML, Data Science, and Software Development opportunities.
            </p>
            <div className="flex flex-col items-center gap-3 text-gray-300">
              <a href="mailto:sweetycarolin00@gmail.com" className="hover:text-sky-400 transition">sweetycarolin00@gmail.com</a>
              <p>+91 86108 66698</p>
              <a href="https://www.linkedin.com/in/sweety-carolin-192809381" target="_blank" rel="noopener noreferrer" className="hover:text-sky-400 transition">LinkedIn Profile</a>
              <p>Trichy, Tamil Nadu, India</p>
            </div>
          </div>
        </div>
      </SectionBg>

      {/* Footer */}
      <footer className="bg-black text-violet-300 text-center py-6 text-sm border-t border-violet-900">
        © 2026 Sweety Carolin E. Built with React & Tailwind CSS.
      </footer>
      </div>
    </ThemeContext.Provider>
  )
}

export default App