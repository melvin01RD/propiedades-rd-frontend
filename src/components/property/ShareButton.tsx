"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "@/components/ui/Icon";

const ITEM = "block w-full px-4 py-2.5 text-left text-sm text-text-primary hover:bg-brand-50";

/** En el celular abre el menú del sistema; en la computadora, WhatsApp o copiar. */
export default function ShareButton({ title, path }: { title: string; path: string }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      const outside = event instanceof PointerEvent && !root.current?.contains(event.target as Node);
      if (outside || (event instanceof KeyboardEvent && event.key === "Escape")) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const link = () => new URL(path, window.location.origin).href;

  async function share() {
    setCopied(null);
    // En la computadora el menú del sistema suele estar vacío
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title, url: link() }).catch(() => {}); // la persona lo canceló
      return;
    }
    setOpen(!open);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(link());
      setCopied("yes");
    } catch {
      setCopied("failed"); // sin https el navegador no lo permite
    }
  }

  function whatsapp() {
    window.open(`https://wa.me/?text=${encodeURIComponent(`${title}\n${link()}`)}`, "_blank", "noopener,noreferrer");
    setOpen(false);
  }

  return (
    <div ref={root} className="relative">
      <button
        type="button"
        onClick={share}
        aria-expanded={open}
        className="flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-text-secondary bg-white border border-brand-100 rounded-xl hover:border-primary hover:text-primary transition-colors"
      >
        <Icon name="share" />
        Compartir
      </button>
      {open && (
        <div className="absolute left-0 sm:left-auto sm:right-0 z-20 mt-2 w-52 py-1 bg-white border border-brand-100 rounded-xl shadow-lg">
          <button type="button" onClick={whatsapp} className={ITEM}>Enviar por WhatsApp</button>
          <button type="button" onClick={copy} className={ITEM}>
            <span role="status">
              {copied === "yes" ? "Enlace copiado" : copied === "failed" ? "Copia el enlace de la barra" : "Copiar enlace"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
