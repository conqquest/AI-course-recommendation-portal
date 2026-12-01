import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#1C1C1C] text-[#ECEAE4] flex flex-col items-center justify-center text-center p-6 space-y-5">
      <div className="text-[10px] font-mono tracking-[0.2em] uppercase text-[#D95338]">
        404 / NOT FOUND
      </div>
      <h2 className="font-serif text-3xl text-[#F2F0EB]">
        Archive Entry Not Found
      </h2>
      <p className="text-xs font-mono text-[#8E8C86] max-w-md">
        The requested route does not exist on the CourseAI frontend.
      </p>
      <Link
        href="/"
        className="border border-white/30 px-5 py-2 text-[10px] font-mono tracking-[0.14em] uppercase hover:border-white hover:text-white transition-colors"
      >
        BACK / 戻る
      </Link>
    </div>
  );
}
