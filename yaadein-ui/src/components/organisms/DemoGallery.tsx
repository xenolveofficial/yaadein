"use client"

import * as React from "react"
import { Camera } from "lucide-react"
import { AlbumChip } from "@/components/molecules/AlbumChip"
import { PhotoThumbnail } from "@/components/molecules/PhotoThumbnail"
import { Button } from "@/components/atoms/Button"
import { demoContent } from "@/content/demo.content"

export interface DemoGalleryProps {
  className?: string
}

/** Static demo of the guest gallery and upload prompt. Uses sample data only, no API. */
export function DemoGallery({ className }: DemoGalleryProps) {
  const [activeAlbum, setActiveAlbum] = React.useState("all")
  const { albums, photos, upload, eventName } = demoContent

  const visible = activeAlbum === "all" ? photos : photos.filter((p) => p.album === activeAlbum)

  return (
    <div className={className}>
      <h1 className="font-display text-h2 font-semibold text-text-primary text-center">{eventName}</h1>

      <div className="mt-6 flex gap-2 overflow-x-auto scrollbar-none pb-2" role="group" aria-label="Albums">
        {albums.map((album) => (
          <AlbumChip
            key={album.id}
            label={album.label}
            icon={album.icon}
            isActive={activeAlbum === album.id}
            count={album.id === "all" ? photos.length : photos.filter((p) => p.album === album.id).length}
            onClick={() => setActiveAlbum(album.id)}
          />
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-[3px]">
        {visible.map((photo, i) => (
          <PhotoThumbnail key={photo.id} src={photo.src} alt={`Sample photo ${i + 1}`} status="ready" />
        ))}
      </div>

      <div className="mt-8 rounded-xl border border-border bg-surface-secondary p-6 flex flex-col items-center gap-3 text-center">
        <div className="h-12 w-12 rounded-full bg-brand-primary-subtle flex items-center justify-center">
          <Camera className="h-6 w-6 text-brand-primary" />
        </div>
        <h2 className="font-body font-bold text-h3 text-text-primary">{upload.heading}</h2>
        <p className="font-body text-body text-text-secondary max-w-md">{upload.body}</p>
        <Button variant="secondary" disabled>
          {upload.button}
        </Button>
      </div>
    </div>
  )
}
