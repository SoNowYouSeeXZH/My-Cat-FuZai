import Link from "next/link";
import { CatKeeperPromo } from "./components/pet/CatKeeperPromo";
import { LocalDiaryHome } from "./components/pet/LocalDiaryHome";
import { knowledgeNotes } from "./lib/knowledge-notes";

function KnowledgeNotesPreview() {
  return (
    <section id="notes" className="scroll-mt-24 border-t border-[#B7DCEB] bg-[#eef7fa]/55 px-5 py-10 md:px-8">
      <div className="mx-auto max-w-6xl">
        <div data-reveal="up" className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-wide text-slate-500">陪猫咪发呆时，顺手记下的学习笔记</p>
            <h2 className="mt-3 text-2xl font-black text-slate-800">知识日记</h2>
            <p className="mt-3 max-w-xl leading-7 text-slate-600">
              猫咪在旁边打盹，这里把后端学习记录和 AI Agent 笔记整理成一篇篇可以回看的文章。
            </p>
          </div>
          <Link href="/notes" className="motion-press inline-flex h-10 w-fit items-center rounded-md border border-[#B7DCEB] bg-white/80 px-4 text-sm font-bold text-slate-600 transition hover:text-sky-900">
            查看全部笔记 <span aria-hidden="true" className="ml-2">↗</span>
          </Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {knowledgeNotes.slice(0, 4).map((note) => (
            <Link key={note.slug} href={`/notes/${note.slug}`} data-reveal="pop" className="note-card group bg-white/65">
              <div className="flex items-center justify-between gap-3">
                <span className="xhs-pill bg-[#A8D8EA]/75 text-xs font-black text-sky-900">{note.category.label}</span>
                <span className="text-xs font-semibold text-slate-400">{note.readingTime}</span>
              </div>
              <h3 className="mt-4 text-xl font-black text-slate-950 transition group-hover:text-rose-600">{note.title}</h3>
              {note.excerpt && <p className="mt-3 line-clamp-2 text-sm leading-7 text-slate-600">{note.excerpt}</p>}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  return <LocalDiaryHome notes={<KnowledgeNotesPreview />} promotion={<CatKeeperPromo />} />;
}
