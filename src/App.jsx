import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Terminal, Cpu, Coffee, GitBranch, Database, Brain, Bot,
  MessageCircle, Users, Award, Puzzle, RefreshCw, Clock,
  Zap, Lightbulb, Sparkles, Heart, Code2, ExternalLink,
  ChevronLeft, ChevronRight, Phone, Mail,
} from 'lucide-react'
import profilePic from './assets/profile.png'
import aboutPhoto from './assets/about-photo.png'

// Fixed set of stars so they don't re-randomize on every render
const STARS = Array.from({ length: 120 }, (_, i) => ({
  id: i,
  top: Math.random() * 100,
  left: Math.random() * 100,
  size: Math.random() * 2 + 0.5,
  delay: Math.random() * 4,
  duration: Math.random() * 3 + 2,
}))

function NightSky() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <div
        className="absolute -inset-y-1/4 -left-1/4 w-[150%] h-[150%] opacity-20 blur-3xl"
        style={{
          background:
            'linear-gradient(115deg, transparent 30%, rgba(96,165,250,0.25) 45%, rgba(167,139,250,0.3) 50%, rgba(96,165,250,0.25) 55%, transparent 70%)',
        }}
      />
      {STARS.map((star) => (
        <span
          key={star.id}
          className="absolute rounded-full bg-white"
          style={{
            top: `${star.top}%`,
            left: `${star.left}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: 0.8,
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
  return (
    <section id={id} className={`relative bg-black overflow-hidden ${className}`}>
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

// Inline brand SVGs so we don't depend on lucide-react's brand icon exports,
// which vary between package versions.
function InstagramIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function LinkedinIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1s2.48 1.12 2.48 2.5zM.24 8.25h4.5V23h-4.5V8.25zM8.75 8.25h4.31v2.01h.06c.6-1.13 2.06-2.32 4.24-2.32 4.53 0 5.37 2.98 5.37 6.86V23h-4.5v-6.7c0-1.6-.03-3.66-2.23-3.66-2.24 0-2.58 1.75-2.58 3.55V23h-4.5V8.25z" />
    </svg>
  )
}

function GithubIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.04-.72.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.75 2.7 1.25 3.36.96.1-.75.4-1.25.72-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A10.51 10.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  )
}

// Circular icon button that links straight out to a social/contact destination
const SOCIAL_LINKS = [
  { name: 'Instagram', icon: InstagramIcon, href: 'https://www.instagram.com/pageofzeldiya_11?igsh=MWZ0N3FocmJ3NXk1cg==' },
  { name: 'LinkedIn', icon: LinkedinIcon, href: 'https://www.linkedin.com/in/sweety-carolin-192809381' },
  { name: 'Phone', icon: Phone, href: 'tel:+918610866698' },
  { name: 'Email', icon: Mail, href: 'mailto:sweetycarolin00@gmail.com' },
  { name: 'GitHub', icon: GithubIcon, href: 'https://github.com/dashboardgithub' },
]

function SocialIconLink({ name, icon: Icon, href }) {
  const isExternal = href.startsWith('http')
  return (
    <motion.a
      href={href}
      target={isExternal ? '_blank' : undefined}
      rel={isExternal ? 'noopener noreferrer' : undefined}
      aria-label={name}
      title={name}
      whileHover={{ scale: 1.15, y: -3 }}
      whileTap={{ scale: 0.95 }}
      className="w-10 h-10 rounded-full border border-violet-400/70 flex items-center justify-center text-violet-200 hover:text-sky-400 hover:border-sky-400 transition"
    >
      <Icon className="w-[18px] h-[18px]" />
    </motion.a>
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

const CORE_SKILLS = [
  { name: 'Python', icon: Terminal },
  { name: 'C', icon: Cpu },
  { name: 'Java', icon: Coffee },
  { name: 'DSA', icon: GitBranch },
  { name: 'SQL', icon: Database },
  { name: 'Machine Learning', icon: Brain },
  { name: 'Artificial Intelligence', icon: Bot },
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

const CERTIFICATIONS = [
  {
    title: 'Paper Presentation — Festronix\'2k25',
    description: 'National-level symposium at Ramakrishna College of Engineering, Trichy',
  },
  {
    title: 'Cyber Security & Ethical Hacking Workshop',
    description: 'Conducted by Ditto Security, part of Vortex — national-level symposium at NIT Trichy',
  },
  {
    title: 'Foundational Course on Applied Machine Learning and AI',
    description: 'Offered by CII Centre for AI — NCVET recognized certification',
  },
  {
    title: 'General English Course',
    description: '3-month course covering listening, speaking, reading, and writing, completed at Triumph Hub, Trichy',
  },
  {
    title: 'Hackwell Hackathon — Participant',
    description: 'Participated in Hackwell, conducted by Saranathan College of Engineering',
  },
]

// A single square-ish certification card: fixed size, title pinned to the
// top-center, description beneath, and a slight pop on hover.
function CertificationCard({ title, description }) {
  return (
    <motion.div
      whileHover={{ scale: 1.06, y: -6 }}
      transition={{ type: 'spring', stiffness: 260, damping: 18 }}
      className="flex-shrink-0 w-48 sm:w-56 h-72 sm:h-80 bg-black border border-violet-800 hover:border-sky-400 rounded-2xl p-5 flex flex-col items-center text-center"
    >
      <h3 className="font-semibold text-white text-sm sm:text-base leading-snug mb-3">
        {title}
      </h3>
      <div className="w-10 h-[2px] bg-gradient-to-r from-sky-400 to-violet-400 rounded-full mb-4 shrink-0" />
      <p className="text-gray-400 text-xs sm:text-sm leading-relaxed overflow-y-auto">
        {description}
      </p>
    </motion.div>
  )
}

// Carousel that shows 3 certification cards at a time, with prev/next
// arrow controls beneath it.
function CertificationsCarousel({ items }) {
  const [startIndex, setStartIndex] = useState(0)
  const visibleCount = 3
  const maxStart = Math.max(items.length - visibleCount, 0)

  function goPrev() {
    setStartIndex((i) => Math.max(i - 1, 0))
  }
  function goNext() {
    setStartIndex((i) => Math.min(i + 1, maxStart))
  }

  const visibleItems = items.slice(startIndex, startIndex + visibleCount)

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-full flex justify-center overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={startIndex}
            className="flex gap-5 sm:gap-6"
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {visibleItems.map((cert) => (
              <CertificationCard key={cert.title} title={cert.title} description={cert.description} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-6">
        <button
          onClick={goPrev}
          disabled={startIndex === 0}
          aria-label="Previous certifications"
          className="w-10 h-10 rounded-full border border-violet-700 flex items-center justify-center text-violet-200 hover:border-sky-400 hover:text-sky-400 transition disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex gap-2">
          {Array.from({ length: maxStart + 1 }).map((_, i) => (
            <span
              key={i}
              className={`w-2 h-2 rounded-full transition ${
                i === startIndex ? 'bg-sky-400' : 'bg-violet-900'
              }`}
            />
          ))}
        </div>

        <button
          onClick={goNext}
          disabled={startIndex === maxStart}
          aria-label="Next certifications"
          className="w-10 h-10 rounded-full border border-violet-700 flex items-center justify-center text-violet-200 hover:border-sky-400 hover:text-sky-400 transition disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  )
}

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

function App() {
  const [showSplash, setShowSplash] = useState(true)
  const [heroStep, setHeroStep] = useState(0)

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
    <>
      <CursorTrail />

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
            className="flex flex-col gap-5 items-center md:items-start"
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
            <div className="flex gap-3">
              {SOCIAL_LINKS.map((social) => (
                <SocialIconLink key={social.name} {...social} />
              ))}
            </div>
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
            <GradientHeading className="text-4xl md:text-5xl mb-12">Core Skills</GradientHeading>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-6">
            {CORE_SKILLS.map((skill) => (
              <SkillIconCard key={skill.name} icon={skill.icon} name={skill.name} />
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
        <motion.div
          className="max-w-3xl mx-auto"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={emergeContainer}
        >
          <motion.div variants={emergeItem}>
            <GradientHeading className="text-4xl md:text-5xl mb-10 text-center">Experience</GradientHeading>
          </motion.div>
          <motion.div variants={emergeItem} className="bg-black border border-violet-800 rounded-xl p-6">
            <p className="text-sky-400 text-sm font-medium mb-1">Ongoing</p>
            <h3 className="text-xl font-semibold mb-1 text-white">Machine Learning with Python — Intern</h3>
            <p className="text-violet-200 mb-3">Shiksha Vertex</p>
            <p className="text-gray-400 text-sm leading-relaxed">
              Applying Python and machine learning concepts to real-world problem
              statements; working with ML libraries and workflows.
            </p>
          </motion.div>
        </motion.div>
      </SectionBg>

      {/* Certifications Section — carousel of fixed-size vertical cards, 3 visible at a time */}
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
          <motion.div variants={emergeItem}>
            <CertificationsCarousel items={CERTIFICATIONS} />
          </motion.div>
        </motion.div>
      </SectionBg>

      {/* Contact Section */}
      <SectionBg id="contact" className="min-h-screen flex items-center justify-center py-20 px-6 text-white">
        <motion.div
          className="max-w-2xl mx-auto text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={emergeContainer}
        >
          <motion.div variants={emergeItem}>
            <GradientHeading className="text-4xl md:text-5xl mb-6">Get In Touch</GradientHeading>
          </motion.div>
          <motion.p variants={emergeItem} className="text-gray-400 mb-8">
            Open to AI Engineering, ML, Data Science, and Software Development opportunities.
          </motion.p>
          <motion.div variants={emergeItem} className="flex flex-col items-center gap-3 text-gray-300">
            <a href="mailto:sweetycarolin00@gmail.com" className="hover:text-sky-400 transition">sweetycarolin00@gmail.com</a>
            <p>+91 86108 66698</p>
            <a href="https://www.linkedin.com/in/sweety-carolin-192809381" target="_blank" rel="noopener noreferrer" className="hover:text-sky-400 transition">LinkedIn Profile</a>
            <p>Trichy, Tamil Nadu, India</p>
          </motion.div>
        </motion.div>
      </SectionBg>

      {/* Footer */}
      <footer className="bg-black text-violet-300 text-center py-6 text-sm border-t border-violet-900">
        © 2026 Sweety Carolin E. Built with React & Tailwind CSS.
      </footer>
    </>
  )
}

export default App