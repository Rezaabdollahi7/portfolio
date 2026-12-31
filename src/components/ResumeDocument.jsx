import { experience, languages, profile, projects, skills, socials } from "#constants";

// Single-column ATS-ready resume rendered in the Resume window and print view.
// Pulls directly from src/constants/profile.js and src/constants/projects.js
// so it never drifts from the site or lists removed projects.
const ResumeDocument = () => {
  const github = socials.find((s) => s.id === "github");
  const linkedin = socials.find((s) => s.id === "linkedin");

  return (
    <div className="resume-doc">
      <div className="resume-head">
        <div>
          <h1>{profile.name}</h1>
          <p className="resume-role">{profile.role}</p>
          <p className="resume-subtitle">{profile.subtitle}</p>
        </div>
        <ul className="resume-contact">
          <li>{profile.location}</li>
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>
            <a href={profile.phoneHref}>{profile.phone}</a>
          </li>
          <li>
            <a href={profile.website}>srezadev.ir</a>
          </li>
          <li>
            <a href={github.href}>github.com/Rezaabdollahi7</a>
          </li>
          {linkedin && (
            <li>
              <a href={linkedin.href}>linkedin.com/in/rezaabdollahi7</a>
            </li>
          )}
        </ul>
      </div>

      <section>
        <h2>Summary</h2>
        <p>{profile.summary[0]} {profile.summary[1]}</p>
        <p className="resume-workflow">{profile.aiWorkflow}</p>
      </section>

      <section>
        <h2>Experience</h2>
        {experience.map((item) => (
          <div key={item.id} className="resume-item">
            <div className="resume-item-head">
              <h3>
                {item.role} — {item.company}
                {item.status ? <span> · {item.status}</span> : null}
                {item.companyUrl && (
                  <>
                    {" "}
                    <a className="resume-link" href={item.companyUrl}>
                      {item.companyUrl.replace(/^https?:\/\//, "")}
                    </a>
                  </>
                )}
              </h3>
              {item.dates && <span className="resume-year">{item.dates}</span>}
            </div>
            <p>{item.summary}</p>
            {item.bullets?.length > 0 && (
              <ul>
                {item.bullets.map((b) => (
                  <li key={b.slice(0, 28)}>{b}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>

      <section>
        <h2>Projects</h2>
        {projects.map((p) => (
          <div key={p.id} className="resume-item">
            <div className="resume-item-head">
              <h3>
                {p.title} <span>· {p.role ?? p.kind}</span>
                {p.links[0] && (
                  <>
                    {" "}
                    <a className="resume-link" href={p.links[0].href}>
                      {p.links[0].href.replace(/^https?:\/\//, "")}
                    </a>
                  </>
                )}
              </h3>
              <span className="resume-year">{p.timeline ?? p.year}</span>
            </div>
            <p>{p.id === "dofixo" ? profile.proof.dofixoSummary + ". " + p.summary : p.summary}</p>
            <ul>
              {p.highlights.slice(0, 2).map((point) => (
                <li key={point.slice(0, 24)}>{point}</li>
              ))}
            </ul>
            <p className="resume-stack">Tech Stack: {p.stack.join(" · ")}</p>
          </div>
        ))}
      </section>

      <section>
        <h2>Skills</h2>
        <dl className="resume-skills">
          {skills.map((group) => (
            <div key={group.category}>
              <dt>{group.category}</dt>
              <dd>{group.items.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section>
        <h2>Education</h2>
        <p>
          <strong>{profile.education}</strong>
          {profile.graduationYear ? ` · ${profile.graduationYear}` : ""}
          <br />
          {profile.university}
        </p>
      </section>

      <section>
        <h2>Languages</h2>
        <p>
          {languages
            .map((l) => (l.level ? `${l.language} (${l.level})` : l.language))
            .join(" · ")}
        </p>
      </section>
    </div>
  );
};

export default ResumeDocument;
