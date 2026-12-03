"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  addLocalPhoto, exportLocalPhotos, importLocalPhotos, listLocalPhotos, removeLocalPhoto, updateLocalPhoto,
} from "@/app/lib/local-photo-store";
import { diaryErrorMessage, type DiaryPhoto, type PhotoUpdates } from "@/app/lib/photo-diary";

type DiaryContext = {
  photos: DiaryPhoto[];
  ready: boolean;
  error: string;
  refresh: () => Promise<void>;
  addPhoto: (data: FormData) => Promise<void>;
  updatePhoto: (id: string, updates: PhotoUpdates, expected?: PhotoUpdates) => Promise<void>;
  removePhoto: (id: string) => Promise<void>;
  exportBackup: () => AsyncGenerator<{ blob: Blob; last: boolean }>;
  importBackup: (file: File) => Promise<{ added: number; skipped: number }>;
};
const Context = createContext<DiaryContext | null>(null);

export function LocalDiaryProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<{ photos: DiaryPhoto[]; revision: number }>({ photos: [], revision: 0 });
  const photos = snapshot.photos;
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const generation = useRef(0);
  const mounted = useRef(false);
  const channel = useRef<BroadcastChannel | null>(null);
  const ownedUrls = useRef(new Map<string, number>());

  const refresh = useCallback(async () => {
    const current = ++generation.current;
    let urls: string[] = [];
    try {
      const records = await listLocalPhotos();
      if (!mounted.current || current !== generation.current) return;
      const next = records.map(({ image, ...metadata }) => {
        const image_url = URL.createObjectURL(image);
        urls.push(image_url);
        ownedUrls.current.set(image_url, current);
        return { ...metadata, image_url };
      }).sort((a, b) => Date.parse(b.uploaded_at) - Date.parse(a.uploaded_at) || a.id.localeCompare(b.id));
      setSnapshot({ photos: next, revision: current });
      urls = []; // Owned by the photos effect after this snapshot commits.
      setError("");
      setReady(true);
    } catch (cause) {
      urls.forEach((url) => { URL.revokeObjectURL(url); ownedUrls.current.delete(url); });
      if (mounted.current && current === generation.current) { setError(diaryErrorMessage(cause)); setReady(true); }
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    const urls = ownedUrls.current;
    void refresh();
    const onFocus = () => { void refresh(); };
    window.addEventListener("focus", onFocus);
    if (typeof BroadcastChannel !== "undefined") {
      channel.current = new BroadcastChannel("fuzai-diary-changes");
      channel.current.onmessage = onFocus;
    }
    return () => {
      mounted.current = false;
      window.removeEventListener("focus", onFocus);
      channel.current?.close();
      channel.current = null;
      urls.forEach((_, url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, [refresh]);

  useEffect(() => {
    ownedUrls.current.forEach((revision, url) => {
      // Newer snapshots may be queued but not rendered yet: don't revoke them.
      if (revision < snapshot.revision) { URL.revokeObjectURL(url); ownedUrls.current.delete(url); }
    });
  }, [snapshot]);

  const changed = useCallback(async () => {
    channel.current?.postMessage("changed");
    await refresh();
  }, [refresh]);

  const addPhoto = useCallback(async (data: FormData) => {
    await addLocalPhoto(data);
    await changed();
    // This is best-effort; backups are still required even if persistence is granted.
    void navigator.storage?.persist?.().catch(() => {});
  }, [changed]);
  const updatePhoto = useCallback(async (id: string, updates: PhotoUpdates, expected?: PhotoUpdates) => {
    try { await updateLocalPhoto(id, updates, expected); }
    catch (cause) { await refresh(); throw cause; }
    await changed();
  }, [changed, refresh]);
  const removePhoto = useCallback(async (id: string) => {
    await removeLocalPhoto(id);
    await changed();
  }, [changed]);
  const importBackup = useCallback(async (file: File) => {
    const result = await importLocalPhotos(file);
    await changed();
    return result;
  }, [changed]);

  return (
    <Context.Provider value={{ photos, ready, error, refresh, addPhoto, updatePhoto, removePhoto, importBackup, exportBackup: exportLocalPhotos }}>
      {children}
    </Context.Provider>
  );
}

export function useLocalDiary() {
  const diary = useContext(Context);
  if (!diary) throw new Error("本地相册组件必须放在 LocalDiaryProvider 中。");
  return diary;
}
