'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import type { Credit, Project } from '../data/projects'
import { bodyFont, displayFont } from '../lib/fonts'

// Roles that are treated as part of the edit when the same person also has
// an "Editor" credit on this project — e.g. Luis doing his own sound design
// and color grading doesn't need two extra lines repeating his name.
const FOLDED_INTO_EDITOR_ROLES = new Set(['Sound Design', 'Colorist'])

function formatRoleList(roles: string[]): string {
  if (roles.length <= 1) return roles[0] ?? ''
  return `${roles.slice(0, -1).join(', ')} & ${roles[roles.length - 1]}`
}

// Groups credits by name so one person wearing several hats (common on
// solo-shot projects) shows up as a single line — "Director, DP & Editor:
// Luis Lomeli Oseguera" — instead of repeating their name once per role.
// Different people keep their own separate lines, same as always.
function groupCredits(credits: Credit[]): { name: string; roleLabel: string }[] {
  const order: string[] = []
  const rolesByName = new Map<string, string[]>()
  for (const c of credits) {
    if (!rolesByName.has(c.name)) {
      rolesByName.set(c.name, [])
      order.push(c.name)
    }
    rolesByName.get(c.name)!.push(c.role)
  }
  return order.map((name) => {
    let roles = rolesByName.get(name)!
    if (roles.includes('Editor')) {
      roles = roles.filter((r) => !FOLDED_INTO_EDITOR_ROLES.has(r))
    }
    return { name, roleLabel: formatRoleList(roles) }
  })
}

export default function ProjectDetail({ project }: { project: Project }) {
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null)
  const creditLines = groupCredits(project.credits)
  const heroAspect = project.aspect ?? '16/9'

  useEffect(() => {
    if (lightboxIndex === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null)
      if (e.key === 'ArrowRight') setLightboxIndex((i) => (i === null ? null : (i + 1) % project.screengrabs.length))
      if (e.key === 'ArrowLeft') setLightboxIndex((i) => (i === null ? null : (i - 1 + project.screengrabs.length) % project.screengrabs.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [lightboxIndex, project.screengrabs.length])

  return (
    <main style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
      <div className="project-header-row" style={{ display: 'flex', alignItems: 'flex-end', gap: 24 }}>
        <div
          style={{
            position: 'relative',
            flex: 1,
            minWidth: 0,
            aspectRatio: heroAspect,
            background: '#000',
          }}
        >
          <iframe
            loading="lazy"
            title={`${project.title} video player`}
            src={`https://play.gumlet.io/embed/${project.gumletVideoId}?background=false&autoplay=false&loop=false&disable_player_controls=false`}
            style={{ border: 'none', position: 'absolute', top: 0, left: 0, height: '100%', width: '100%' }}
            referrerPolicy="origin"
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write;"
            allowFullScreen
          />
        </div>

        <div
          className="project-credits"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            flexShrink: 0,
            maxWidth: 220,
          }}
        >
          {creditLines.map(({ name, roleLabel }) => (
            <div
              key={name}
              style={{
                fontSize: 12,
                letterSpacing: '0.04em',
                color: 'var(--fg)',
              }}
            >
              <span style={{ opacity: 0.7 }}>{roleLabel}: </span>
              <span style={{ fontSize: 15, fontWeight: 700, color: 'var(--title)' }}>{name}</span>
            </div>
          ))}
        </div>
      </div>

      <h1
        className={`${displayFont.className} project-title`}
        style={{
          fontSize: 40,
          lineHeight: 1.1,
          margin: 0,
          color: 'var(--title)',
        }}
      >
        {project.title}
      </h1>

      <div style={{ borderTop: '1px solid var(--divider)' }} />

      {/* Masonry stills — each screengrab keeps its own real aspect ratio
          (2.35:1 down to 4:3) instead of one uniform size repeated, same
          system as the category grid. */}
      <div
        className="project-stills-masonry"
        style={{ columnCount: 1, columnGap: 14 }}
      >
        <style>{`
          .project-stills-masonry { column-count: 1; }
          @media (min-width: 720px) { .project-stills-masonry { column-count: 2; } }
          @media (min-width: 1100px) { .project-stills-masonry { column-count: 3; } }
        `}</style>
        {project.screengrabs.map((grab, i) => (
          <div
            key={grab.src}
            onClick={() => setLightboxIndex(i)}
            style={{
              position: 'relative',
              width: '100%',
              aspectRatio: grab.aspect ?? '16/9',
              breakInside: 'avoid',
              marginBottom: 14,
              cursor: 'pointer',
            }}
          >
            <Image
              src={grab.src}
              alt={`${project.title} screengrab ${i + 1}`}
              fill
              sizes="(min-width: 1100px) 33vw, (min-width: 720px) 50vw, 100vw"
              style={{ objectFit: 'cover' }}
            />
          </div>
        ))}
      </div>

      {project.notes && project.notes.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {project.notes.map((note, i) => (
            <div key={i} style={{ fontSize: 14 }}>
              {note}
            </div>
          ))}
        </div>
      )}

      {lightboxIndex !== null && (
        <div
          onClick={() => setLightboxIndex(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.92)',
            zIndex: 2000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <button
            onClick={() => setLightboxIndex(null)}
            aria-label="Close"
            style={{
              position: 'absolute',
              top: 20,
              right: 24,
              background: 'none',
              border: 'none',
              color: '#ffffff',
              fontSize: 28,
              cursor: 'pointer',
            }}
          >
            ✕
          </button>

          {project.screengrabs.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setLightboxIndex((i) => (i === null ? null : (i - 1 + project.screengrabs.length) % project.screengrabs.length))
                }}
                aria-label="Previous screengrab"
                style={{
                  position: 'absolute',
                  left: 20,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: 36,
                  cursor: 'pointer',
                }}
              >
                ‹
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setLightboxIndex((i) => (i === null ? null : (i + 1) % project.screengrabs.length))
                }}
                aria-label="Next screengrab"
                style={{
                  position: 'absolute',
                  right: 20,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#ffffff',
                  fontSize: 36,
                  cursor: 'pointer',
                }}
              >
                ›
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '90vw',
              height: '90vh',
            }}
          >
            <Image
              src={project.screengrabs[lightboxIndex].src}
              alt={`${project.title} screengrab ${lightboxIndex + 1} enlarged`}
              fill
              sizes="90vw"
              style={{ objectFit: 'contain' }}
            />
          </div>
        </div>
      )}
    </main>
  )
}
