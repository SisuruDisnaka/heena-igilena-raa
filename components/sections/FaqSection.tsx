import { faqs } from '@/data/faq';

export function FaqSection() {
  return (
    <section id="faq" className="alt">
      <div className="wrap">
        <h2 className="rv">Questions, answered</h2>
        <div id="faqs" style={{ maxWidth: 760 }}>
          {faqs.map((f) => (
            // `name` groups the <details> so only one is open at a time.
            <details key={f.q} {...{ name: 'faq' }}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
