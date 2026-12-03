import { Suspense } from "react";
import { LocalPhotoDetail } from "@/app/components/pet/LocalPhotoDetail";

export default function PhotoPage() {
  return (
    <Suspense fallback={<p role="status" className="px-5 pb-12 pt-28 text-slate-600">正在打开照片日记…</p>}>
      <LocalPhotoDetail />
    </Suspense>
  );
}
