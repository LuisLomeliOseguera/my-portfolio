'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import type { Project } from '../data/projects'
import { bodyFont } from '../lib/fonts'

export default function ProjectGrid({ projects }: { projects: Project[] }) {
  const [hovered, setHovered] = useState<string | null>(null)

  return (
    <main
      className="project-masonry"
      style={{
        columnCount: 1,
        columnGap: 28,
      }}
    >
      <style>{`
        .project-masonry { column-count: 1; }
        @media (min-width: 720px) { .project-masonry { column-count: 2; } }
        @media (min-width: 1100px) { .project-masonry { column-count: 3; } }
      `}</style>
      {projects.map((project) => {
        const isHovered = hovered === project.slug
        return (
          <Link
            key={project.slug}
            href={`/project/${project.slug}`}
            style={{ textDecoration: 'none', display: 'block', breakInside: 'avoid', marginBottom: 28 }}
            onMouseEnter={() => setHovered(project.slug)}
            onMouseLeave={() => setHovered(null)}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                aspectRatio: project.aspect ?? '16/9',
                overflow: 'hidden',
                cursor: 'pointer',
              }}
            >
              <Image
                src={project.thumbnail}
                alt={project.title}
                fill
                sizes="(min-width: 1100px) 33vw, (min-width: 720px) 50vw, 100vw"
                style={{
                  objectFit: 'cover',
                  transition: 'transform 0.6s ease',
                  transform: isHovered ? 'scale(1.045)' : 'scale(1)',
                }}
              />

              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.15) 45%, rgba(0,0,0,0) 70%)',
                  opacity: isHovered ? 1 : 0,
                  display: 'flex',
                  alignItems: 'flex-end',
                  padding: 14,
                  transition: 'opacity 0.35s ease',
                }}
              >
                <span
                  className={bodyFont.className}
                  style={{
                    color: '#ffffff',
                    fontSize: 15,
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                  }}
                >
                  {project.title}
                </span>
              </div>
            </div>
          </Link>
        )
      })}
    </main>
  )
}
