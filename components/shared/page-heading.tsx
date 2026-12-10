export function PageHeading({ title, description, action }: { title: string; description?: string; action?: React.ReactNode }) {
  return <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="flex flex-col gap-2"><h1 className="text-3xl leading-tight sm:text-4xl">{title}</h1>{description && <p className="max-w-2xl text-muted-foreground">{description}</p>}</div>{action}
  </div>;
}
