export function PageHeading({ title, description, action, headingLevel = 1 }: { title: string; description?: string; action?: React.ReactNode; headingLevel?: 1 | 2 }) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="flex flex-col gap-2"><Heading className="text-3xl leading-tight sm:text-4xl">{title}</Heading>{description && <p className="max-w-2xl text-muted-foreground">{description}</p>}</div>{action}
  </div>;
}
