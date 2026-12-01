import { ENGINEERING_STACK_SPECS } from "../data/siteContent";

export function StackSpecSection() {
  return (
    <section
      id="stack"
      className="section shell"
      aria-labelledby="stack-heading"
    >
      <div className="section-head">
        <h2 id="stack-heading">Engineering stack</h2>
        <p className="section-head__lead">
          We write real backend code—typed graphs, versioned tool servers, and CI evals—not brittle no-code glue.
        </p>
      </div>

      <div className="spec-table-wrap">
        <table className="spec-table">
          <caption className="sr-only">
            DeepInference core agent stack
          </caption>
          <thead>
            <tr>
              <th scope="col">Area</th>
              <th scope="col">Tools</th>
              <th scope="col">What it handles</th>
            </tr>
          </thead>
          <tbody>
            {ENGINEERING_STACK_SPECS.map((row) => (
              <tr key={row.layer}>
                <th scope="row" className="spec-table__layer">
                  {row.layer}
                </th>
                <td className="spec-table__tech mono">{row.technologies}</td>
                <td>{row.whatItHandles}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
