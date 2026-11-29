import {
  siArduino,
  siClaude,
  siModelcontextprotocol,
  siAutocad,
  siCss,
  siDocker,
  siDrizzle,
  siEspressif,
  siFigma,
  siGit,
  siGithub,
  siGitlab,
  siGo,
  siGooglecalendar,
  siGooglegemini,
  siGooglesheets,
  siHtml5,
  siJavascript,
  siMysql,
  siNextdotjs,
  siOpencv,
  siPhp,
  siPostgresql,
  siPostman,
  siPython,
  siQuasar,
  siRaspberrypi,
  siReact,
  siSwagger,
  siTailwindcss,
  siTypescript,
  siVite,
  siVuedotjs,
} from 'simple-icons'

export const ICONS = {
  arduino: siArduino,
  claude: siClaude,
  mcp: siModelcontextprotocol,
  autocad: siAutocad,
  css: siCss,
  docker: siDocker,
  drizzle: siDrizzle,
  espressif: siEspressif,
  figma: siFigma,
  git: siGit,
  github: siGithub,
  gitlab: siGitlab,
  go: siGo,
  gcal: siGooglecalendar,
  gemini: siGooglegemini,
  gsheets: siGooglesheets,
  html: siHtml5,
  js: siJavascript,
  mysql: siMysql,
  next: siNextdotjs,
  opencv: siOpencv,
  php: siPhp,
  postgres: siPostgresql,
  postman: siPostman,
  python: siPython,
  quasar: siQuasar,
  rpi: siRaspberrypi,
  react: siReact,
  swagger: siSwagger,
  tailwind: siTailwindcss,
  ts: siTypescript,
  vite: siVite,
  vue: siVuedotjs,
}

/** A brand logo from simple-icons, in its own brand colour by default. */
export function Logo({ id, size = 28, mono = false, title }) {
  const icon = ICONS[id]
  if (!icon) return null
  return (
    <svg
      role="img"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={mono ? 'currentColor' : `#${icon.hex}`}
      aria-label={title || icon.title}
    >
      <path d={icon.path} />
    </svg>
  )
}

export function iconTitle(id) {
  return ICONS[id]?.title ?? id
}
