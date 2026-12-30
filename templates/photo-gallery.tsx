"use client";

import { useState } from "react";
import { ArrowLeftIcon, ArrowRightIcon, DownloadIcon, HeartIcon, XIcon } from "@plankui/icons";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { IconButton } from "@/components/ui/icon-button";
import { MediaOverlay } from "@/components/ui/media-overlay";
import { SearchField } from "@/components/ui/search-field";
import { Segmented } from "@/components/ui/segmented";

/** Landscapes drawn in code so the template works offline. Put your own picture addresses in `src`. */
const scene = (sky: string, low: string, hill: string, sun: [number, number, number], w: number, h: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset=".7" stop-color="${low}"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#s)"/><circle cx="${w * sun[0]}" cy="${h * sun[1]}" r="${sun[2]}" fill="#fff6dc"/><g fill="${hill}"><path opacity=".35" d="M0 ${h * 0.62}L${w * 0.18} ${h * 0.46}L${w * 0.34} ${h * 0.58}L${w * 0.56} ${h * 0.38}L${w * 0.8} ${h * 0.56}L${w} ${h * 0.44}V${h}H0Z"/><path opacity=".6" d="M0 ${h * 0.72}Q${w * 0.25} ${h * 0.56} ${w * 0.5} ${h * 0.7}T${w} ${h * 0.64}V${h}H0Z"/><path d="M0 ${h * 0.86}Q${w * 0.3} ${h * 0.74} ${w * 0.6} ${h * 0.84}T${w} ${h * 0.8}V${h}H0Z"/></g></svg>`)}`;

type Shape = "wide" | "tall" | "square";
const size: Record<Shape, [number, number]> = { wide: [900, 600], tall: [600, 800], square: [700, 700] };
interface Photo { id: string; name: string; place: string; album: string; shape: Shape; src: string }
const photo = (id: string, name: string, place: string, album: string, shape: Shape, sky: string, low: string, hill: string, sun: [number, number, number]): Photo => ({ id, name, place, album, shape, src: scene(sky, low, hill, sun, ...size[shape]) });
const photos = [
  photo("1", "First light", "Senja, Norway", "Coast", "wide", "#3d5a80", "#f2b38a", "#26364d", [0.24, 0.4, 34]),
  photo("2", "Tall grass", "Alentejo, Portugal", "Fields", "tall", "#5b9bd5", "#f3e2a9", "#6d7a34", [0.7, 0.26, 40]),
  photo("3", "Red ridge", "Wadi Rum, Jordan", "Desert", "square", "#d98a5b", "#f6d7ae", "#7f3520", [0.64, 0.3, 44]),
  photo("4", "Low tide", "Lofoten, Norway", "Coast", "tall", "#8ecae6", "#e4f1f1", "#2b5d6b", [0.32, 0.2, 30]),
  photo("5", "Harvest", "Tuscany, Italy", "Fields", "wide", "#79a9d1", "#f7d488", "#8a6a1f", [0.78, 0.32, 36]),
  photo("6", "Moonrise", "Atacama, Chile", "Desert", "wide", "#10162f", "#46507e", "#0b1022", [0.62, 0.22, 26]),
  photo("7", "Fog bank", "Faroe Islands", "Coast", "square", "#a9bcc6", "#e8ecea", "#40545a", [0.5, 0.24, 24]),
  photo("8", "Last dune", "Namib, Namibia", "Desert", "tall", "#e9a15b", "#fbe3bd", "#9b4a1c", [0.3, 0.28, 38]),
  photo("9", "After rain", "Highlands, Scotland", "Fields", "square", "#6f8fa8", "#d6e0cf", "#38543a", [0.76, 0.24, 28]),
];
const albums = ["All", "Coast", "Fields", "Desert"];

/** `hideNav` drops the page header when a host page already provides one. */
export default function PhotoGalleryTemplate({ hideNav = false }: { hideNav?: boolean }) {
  const [album, setAlbum] = useState("All");
  const [query, setQuery] = useState("");
  const [liked, setLiked] = useState<string[]>(["1"]);
  const [open, setOpen] = useState<string | null>(null);
  const shown = photos.filter((p) => (album === "All" || p.album === album) && `${p.name} ${p.place}`.toLowerCase().includes(query.toLowerCase()));
  const at = shown.findIndex((p) => p.id === open);
  const now = shown[at];
  const step = (n: number) => setOpen(shown[(at + n + shown.length) % shown.length].id);
  const like = (id: string) => setLiked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const close = () => { const id = open; setOpen(null); requestAnimationFrame(() => document.getElementById(`photo-${id}`)?.focus()); };
  const heart = (p: Photo) => <IconButton label={liked.includes(p.id) ? `Unlike ${p.name}` : `Like ${p.name}`} aria-pressed={liked.includes(p.id)} icon={<HeartIcon className={liked.includes(p.id) ? "fill-current" : undefined} />} onClick={() => like(p.id)} />;

  return (
    <div className="@container min-h-full bg-paper text-ink">
      <main className="mx-auto grid max-w-6xl content-start gap-6 p-4 @3xl:p-8">
        {!hideNav && (
          <header className="grid gap-1">
            <h1 className="font-display text-3xl font-semibold tracking-tight @3xl:text-4xl">Places worth a detour</h1>
            <p className="text-muted">{photos.length} photos from three years on the road.</p>
          </header>
        )}
        {now ? (
          <section aria-label={now.name} className="grid gap-4" onKeyDown={(e) => { if (e.key === "Escape") close(); const flip = getComputedStyle(e.currentTarget).direction === "rtl" ? -1 : 1; if (e.key === "ArrowLeft") step(-flip); if (e.key === "ArrowRight") step(flip); }}>
            <div className="flex items-center justify-between gap-4">
              <Button autoFocus variant="secondary" size="sm" onClick={close}><XIcon /> Close</Button>
              <span className="text-sm tabular-nums text-muted">{at + 1} of {shown.length}</span>
            </div>
            <div className="grid place-items-center overflow-hidden rounded-panel bg-graphite"><img src={now.src} alt={`${now.name}, ${now.place}`} className="max-h-[32rem] w-full object-contain" /></div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div><h2 className="text-xl font-semibold">{now.name}</h2><p className="text-sm text-muted">{now.place}</p></div>
              <div className="flex gap-2">
                <IconButton variant="secondary" label="Previous photo" icon={<ArrowLeftIcon className="rtl:rotate-180" />} onClick={() => step(-1)} />
                <IconButton variant="secondary" label="Next photo" icon={<ArrowRightIcon className="rtl:rotate-180" />} onClick={() => step(1)} />
                <Button variant={liked.includes(now.id) ? "soft" : "secondary"} aria-pressed={liked.includes(now.id)} onClick={() => like(now.id)}><HeartIcon className={liked.includes(now.id) ? "fill-current" : undefined} /> {liked.includes(now.id) ? "Liked" : "Like"}</Button>
                <Button asChild><a href={now.src} download={`${now.name}.svg`}><DownloadIcon /> Download</a></Button>
              </div>
            </div>
          </section>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Segmented aria-label="Album" size="sm" value={album} onValueChange={setAlbum} options={albums.map((a) => ({ value: a, label: a }))} />
              <SearchField aria-label="Search photos" placeholder="Name or place" value={query} onValueChange={setQuery} className="min-w-48 flex-1 @3xl:ms-auto @3xl:max-w-64" />
            </div>
            {shown.length ? (
              <ul className="columns-1 gap-4 @xl:columns-2 @4xl:columns-3">
                {shown.map((p) => (
                  <li key={p.id} className="mb-4 break-inside-avoid">
                    <MediaOverlay show="hover" actions={heart(p)} media={<img src={p.src} alt="" style={{ aspectRatio: size[p.shape][0] / size[p.shape][1] }} />}>
                      <button id={`photo-${p.id}`} type="button" onClick={() => setOpen(p.id)} className="text-start outline-none after:absolute after:inset-x-0 after:bottom-0 after:h-dvh focus-visible:underline">
                        <span className="block font-semibold">{p.name}</span><span className="text-sm text-white/85">{p.place}</span>
                      </button>
                    </MediaOverlay>
                  </li>
                ))}
              </ul>
            ) : <EmptyState title="No photo matches" description="Try another place, or look in all albums." action={<Button variant="secondary" onClick={() => { setQuery(""); setAlbum("All"); }}>Show all photos</Button>} />}
          </>
        )}
      </main>
    </div>
  );
}
