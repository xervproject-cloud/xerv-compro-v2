import type { Quote } from "@/lib/types";

type WorkQuoteProps = {
  quote: Quote;
};

export function WorkQuote({ quote }: WorkQuoteProps) {
  return (
    <section
      className="section cs-quote"
      id="quote"
      data-tone-start="#1A1238"
      data-tone-end="#1A1238"
    >
      <blockquote>
        <p className="lead">{quote.lead}</p>
        <footer>
          <cite>{quote.name}</cite>
          <span>{quote.role}</span>
        </footer>
      </blockquote>
    </section>
  );
}
