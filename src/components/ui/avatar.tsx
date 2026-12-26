"use client";

import Image from "next/image";
import { Camera } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";

export function Avatar({
  name,
  src,
  size = 36,
  className = "",
  onPhotoSelected,
  uploadLabel = "Upload photo",
}: {
  name: string;
  src?: string | null;
  size?: number;
  className?: string;
  onPhotoSelected?: (file: File) => void;
  uploadLabel?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [failedImageUrl, setFailedImageUrl] = useState("");
  const initials =
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?";

  function choosePhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (file) onPhotoSelected?.(file);
    event.target.value = "";
  }

  const imageUrl = src || "";
  const showPhoto = !!imageUrl && failedImageUrl !== imageUrl;

  return (
    <span
      className={`user-avatar ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.31) }}
    >
      {showPhoto ? (
        <Image
          src={imageUrl}
          alt=""
          width={size}
          height={size}
          unoptimized
          onError={() => setFailedImageUrl(imageUrl)}
        />
      ) : (
        <span aria-hidden="true">{initials}</span>
      )}
      {onPhotoSelected ? (
        <>
          <input
            ref={inputRef}
            className="visually-hidden"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-label={uploadLabel}
            onChange={choosePhoto}
          />
          <button
            className="user-avatar-upload"
            type="button"
            aria-label={uploadLabel}
            onClick={() => inputRef.current?.click()}
          >
            <Camera size={Math.max(12, size * 0.34)} />
          </button>
        </>
      ) : null}
    </span>
  );
}
