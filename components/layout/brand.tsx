import Link from "next/link";
export function Brand() {
  return <Link href="/" className="flex flex-col gap-1 py-2"><span className="font-heading text-xl leading-none">Bedah Rumah</span><span className="text-xs text-muted-foreground">Kabupaten Kuningan</span></Link>;
}
