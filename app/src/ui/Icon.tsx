const paths = {
  compass: <><path d="m20 4-5 16-3.5-7.5L4 9l16-5Z" /><path d="m11.5 12.5 4-4" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></>,
  single: <path d="m12 5 9 5-9 5-9-5 9-5Z M3 15l9 5 9-5" />,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Z M3 12l9 5 9-5 M3 16l9 5 9-5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  reset: <path d="M4 12a8 8 0 1 1 2.5 5.8M4 5v7h7" />,
  lab: <><rect x="4" y="5" width="16" height="11" rx="2" /><path d="M9 20h6m-3-4v4" /></>,
  room: <><path d="M4 6h16v11H4zM9 21l3-4 3 4M12 3v3M8 10h8" /></>,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  text: <path d="M5 6h14M5 12h14M5 18h9" />,
  pin: <><path d="M20 10c0 5-8 10-8 10S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
  stairs: <path d="M3 18h6v-5h6V8h6" />,
  lift: <><rect x="4" y="3" width="16" height="18" rx="2" /><path d="m8 11 2-2 2 2m-2-2v6m2-2 2 2 2-2m-2 2V9" /></>,
} as const

export function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}
