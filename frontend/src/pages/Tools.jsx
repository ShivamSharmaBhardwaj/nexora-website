import { Link } from 'react-router-dom';
import { PageHead } from '../components/ui';
import { tools } from '../data/tools';

export default function Tools() {
  return (
    <>
      <PageHead title="Free tools">Your files are processed on your own phone or computer. They are not uploaded to us. No sign-up needed.</PageHead>
      <div className="wrap space-y-10">
        {[...new Set(tools.map((t) => t.group))].map((g) => (
          <section key={g}>
            <h2 className="mb-4 !text-xl">{g}</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {tools.filter((t) => t.group === g).map((t) => (
                <Link key={t.id} to={`/tools/${t.id}`} className="card flex items-center gap-4 p-5 transition-colors hover:border-brand">
                  <t.icon className="h-7 w-7 shrink-0 text-brand" aria-hidden /><span><span className="block text-lg font-semibold text-ink">{t.name}</span>{t.text}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
        <p>Each tool is free a few times a day. <Link className="link" to="/pricing#premium">Premium removes the limit</Link>.</p>
      </div>
    </>
  );
}
