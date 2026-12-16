import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Site, PageTop, pageHead } from "@/components/axiom/site";
export const Route = createFileRoute("/opportunities")({
  head: () =>
    pageHead(
      "/opportunities",
      "Partnerships & opportunities",
      "Axiom’s markets of interest in Metro Atlanta and Jackson, Mississippi, and the property and partnership conversations we welcome.",
    ),
  component: Opportunities,
});
function Opportunities() {
  return (
    <Site invitation={false}>
      <PageTop
        label="Partnerships & opportunities"
        title="The right place. The right partners."
        description="We welcome conversations about underused properties, feasible joint ventures, and thoughtful partnerships that can create lasting neighborhood value."
      />
      <section className="wrap section detail-grid">
        <div className="eyebrow">Markets of interest</div>
        <div className="markets">
          <div>
            <h2 className="detail-title">Metro Atlanta</h2>
            <p className="prose">
              Exploring selected commercial, multifamily and redevelopment opportunities where
              market demand, asset condition and financial feasibility support a credible plan. Some
              opportunities may be in Tax Allocation Districts (TADs), designated areas where
              tax-increment financing mechanisms may be available subject to eligibility and
              approval.
            </p>
          </div>
          <div>
            <h2 className="detail-title">Jackson, Mississippi</h2>
            <p className="prose">
              Evaluating potential reinvestment opportunities connected to historic commercial
              corridors and surrounding neighborhoods, informed by local partnerships, market
              evidence and the viability of a phased plan.
            </p>
          </div>
        </div>
      </section>
      <section className="wrap section detail-grid border-t">
        <div className="eyebrow">Development focus</div>
        <div>
          <h2>Where we see possibility.</h2>
          <ul className="detail-list">
            {[
              {
                id: "commercial-redevelopment",
                title: "Commercial Redevelopment & Repositioning",
                text: "Existing commercial buildings where a credible use, tenant demand and achievable renovation scope may support renewed utility and value.",
              },
              {
                id: "phased-redevelopment",
                title: "Adaptive Reuse & Phased Redevelopment",
                text: "Properties whose alternative uses can be evaluated against entitlement, code, parking, rehabilitation cost and phase-by-phase economics.",
              },
              {
                id: "partnerships",
                title: "Development Partnerships",
                text: "Property and redevelopment opportunities involving owners, brokers, public stakeholders or capital partners where responsibilities, economics and risks can be defined before commitments are made.",
              },
            ].map((card) => (
              <li id={card.id} key={card.id}>
                <h3>{card.title}</h3>
                <p className="prose">{card.text}</p>
              </li>
            ))}
          </ul>
          <p className="prose" id="mixed-use">
            Neighborhood commercial and mixed-use projects, and phased community development
            alongside experienced partners, also remain areas of potential interest.
          </p>
        </div>
      </section>
      <section className="focus-section">
        <div className="wrap section focus-grid">
          <div>
            <h2 className="eyebrow">Project opportunities</h2>
            <ul className="detail-list">
              <li>Vacant buildings and repositioning sites</li>
              <li>Redevelopment RFPs and public/private dispositions</li>
              <li>Site introductions and feasible joint ventures</li>
            </ul>
          </div>
          <div>
            <h2 className="eyebrow">Collaboration partners</h2>
            <ul className="detail-list">
              <li>Landowners, agencies, and community stakeholders</li>
              <li>Lenders, equity partners, and co-developers</li>
              <li>Architects, brokers, and operating partners</li>
            </ul>
          </div>
          <div>
            <div className="eyebrow">Let’s explore the fit</div>
            <h2 className="mt-6">A shared vision starts here.</h2>
            <Link className="text-link" to="/contact">
              Connect with Axiom <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>
    </Site>
  );
}
