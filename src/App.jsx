import { useState } from "react";
import { validateBatch } from "./validator";
import "./App.css";

const examples = `L17110MH1973PLC019786
U12345TG2020PTC123456
AAA-1234
X17110MH1973PLC019786`;

function App() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState([]);
  const [checked, setChecked] = useState(false);
  const [message, setMessage] = useState("");

  const validCount = results.filter((item) => item.valid).length;
  const invalidCount = results.length - validCount;

  function handleCheck() {
    if (!input.trim()) {
      setResults([]);
      setChecked(false);
      setMessage("Please enter at least one CIN or LLPIN.");
      return;
    }

    setResults(validateBatch(input));
    setChecked(true);
    setMessage("");
  }

  function handleClear() {
    setInput("");
    setResults([]);
    setChecked(false);
    setMessage("");
  }

  async function copyResults() {
    const output = results.map((item) => {
      if (!item.valid) {
        return `${item.input}: INVALID — ${item.errors.join("; ")}`;
      }

      return `${item.input}: VALID FORMAT
Entity: ${item.entity}
Listing: ${item.listing}
State: ${item.state}
Year: ${item.year}
Type: ${item.companyType}`;
    }).join("\n\n");

    try {
      await navigator.clipboard.writeText(output);
      setMessage("Results copied successfully.");
    } catch {
      setMessage("Could not copy. Please copy the results manually.");
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div className="container header-content">
          <a className="logo" href="#">
            <span className="logo-icon">F</span>
            <span>File<span className="accent">Sure</span></span>
          </a>
          <span className="header-label">Business tools / CIN checker</span>
        </div>
      </header>

      <main className="container main">
        <div className="intro">
          <span className="eyebrow">INDIAN CORPORATE IDENTIFIERS</span>
          <h1>CIN &amp; LLPIN <span className="accent">Checker</span></h1>
          <p>
            Decode and validate Indian company and LLP identification
            numbers in seconds. Check multiple identifiers at once.
          </p>
        </div>

        <section className="panel">
          <div className="panel-heading">
            <div>
              <h2>Check identifiers</h2>
              <p>Enter one CIN or LLPIN per line.</p>
            </div>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                setInput(examples);
                setResults([]);
                setChecked(false);
                setMessage("");
              }}
            >
              Load examples
            </button>
          </div>

          <label htmlFor="identifiers">CIN / LLPIN list</label>
          <textarea
            id="identifiers"
            rows="7"
            value={input}
            placeholder={"L17110MH1973PLC019786\nU12345TG2020PTC123456\nAAA-1234"}
            onChange={(event) => {
              setInput(event.target.value);
              setResults([]);
              setChecked(false);
              setMessage("");
            }}
          />

          <div className="input-footer">
            <span>{input.split(/\r?\n/).filter((line) => line.trim()).length} identifiers entered</span>
            <div className="actions">
              <button className="secondary" type="button" onClick={handleClear}>
                Clear
              </button>
              <button className="primary" type="button" onClick={handleCheck}>
                Check identifiers →
              </button>
            </div>
          </div>

          {message && <p className="message" role="status">{message}</p>}
        </section>

        {checked && (
          <section className="results" aria-live="polite">
            <div className="result-heading">
              <div>
                <h2>Validation results</h2>
                <p>{results.length} checked · {validCount} valid · {invalidCount} invalid</p>
              </div>
              <button className="secondary" type="button" onClick={copyResults}>
                Copy results
              </button>
            </div>

            {results.map((item, index) => (
              <article className="result-card" key={`${item.input}-${index}`}>
                <div className="result-top">
                  <strong className="identifier">{item.input}</strong>
                  <span className={item.valid ? "status valid" : "status invalid"}>
                    {item.valid ? "✓ Valid format" : "✕ Invalid"}
                  </span>
                </div>

                {item.valid ? (
                  <div className="details">
                    <div><span>Entity</span><strong>{item.entity}</strong></div>
                    <div><span>Listed / unlisted</span><strong>{item.listing}</strong></div>
                    <div><span>State</span><strong>{item.state}</strong></div>
                    <div><span>Incorporation year</span><strong>{item.year}</strong></div>
                    <div><span>Company type</span><strong>{item.companyType}</strong></div>
                  </div>
                ) : (
                  <ul className="errors">
                    {item.errors.map((error) => <li key={error}>{error}</li>)}
                  </ul>
                )}
              </article>
            ))}
          </section>
        )}

        {!checked && (
          <section className="information">
            <div>
              <span className="info-icon">01</span>
              <h3>21-character CIN</h3>
              <p>Decode listing, industry, state, incorporation year and company type.</p>
            </div>
            <div>
              <span className="info-icon">02</span>
              <h3>8-character LLPIN</h3>
              <p>Validate the three-letter series, hyphen and four-digit sequence.</p>
            </div>
            <div>
              <span className="info-icon">03</span>
              <h3>Bulk checking</h3>
              <p>Paste multiple identifiers and receive individual results.</p>
            </div>
          </section>
        )}

        <footer>
          <strong>Format validation only.</strong> A valid format does not confirm
          registration or current legal status. Verify official records through{" "}
          <a href="https://www.mca.gov.in/" target="_blank" rel="noreferrer">
            MCA services
          </a>.
        </footer>
      </main>
    </div>
  );
}

export default App;