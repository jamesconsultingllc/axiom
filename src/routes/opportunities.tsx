import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Site, PageTop, pageHead } from "@/components/axiom/site";
export const Route = createFileRoute("/opportunities")({
  head: () =>
    pageHead(
      "Partnerships & opportunities",
      "Explore Axiom’s Metro Atlanta development interests and opportunities for landowners, agencies, lenders, equity partners, and co-developers.",
    ),
  component: Opportunities,
});
function Opportunities() {
  return (
    <Site>
      <PageTop
        label="03 / Partnerships & opportunities"
        title="The right place. The right partners."
        description="We welcome conversations about underused properties, feasible joint ventures, and thoughtful partnerships that can create lasting neighborhood value."
      />
      <section className="wrap section detail-grid">
        <aside>
          <div className="eyebrow">Geographic priority</div>
          <h2 className="detail-title">Metro Atlanta</h2>
          <p className="prose">
            With particular interest in redevelopment corridors and Tax Allocation District
            opportunities.
          </p>
        </aside>
        <div>
          <h2>Where we see possibility.</h2>
          <ul className="detail-list">
            <li>
              <h3>Adaptive reuse & repositioning</h3>
              <p className="prose">
                Vacant or underutilized commercial properties with a credible path to stabilization.
              </p>
            </li>
            <li>
              <h3>Neighborhood commercial & mixed-use</h3>
              <p className="prose">
                Right-sized retail, service, and mixed-use projects grounded in verified local
                demand.
              </p>
            </li>
            <li>
              <h3>Phased community development</h3>
              <p className="prose">
                Longer-term interest in mixed-income housing and larger projects alongside
                experienced partners.
              </p>
            </li>
          </ul>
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
