type PageHeaderProps = {
  title: string;
  subtitle: string;
};

export function PageHeader({ title, subtitle }: PageHeaderProps) {
  return (
    <section className="pt-28">
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <div className="ikastara-panel min-h-56 rounded-lg px-6 py-8 text-white sm:px-10 sm:py-12">
          <div className="h-14 w-8 rounded-full border border-white/45 bg-white/15" />
          <div className="mt-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
              <p className="mt-3 text-base text-white/85">{subtitle}</p>
            </div>
            <a
              href="#detail"
              className="inline-flex w-fit items-center rounded border border-white/70 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white hover:text-[#211957]"
            >
              Lihat Detail
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
