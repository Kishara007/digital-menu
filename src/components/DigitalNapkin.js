import { useState } from 'react';

export default function DigitalNapkin({ gasUrl }) {
  const [note, setNote] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle, submitting, success, error

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!note.trim()) return;

    setStatus("submitting");

    try {
      if (gasUrl === "YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL") {
        // Mock successful submission if URL is not configured
        setTimeout(() => {
          setStatus("success");
          setNote("");
          setEmail("");
          setTimeout(() => setStatus("idle"), 5000);
        }, 800);
        return;
      }

      // POST as text/plain to avoid CORS preflight issues with Google Apps Script
      const res = await fetch(gasUrl, {
        method: "POST",
        headers: {
          "Content-Type": "text/plain;charset=utf-8",
        },
        body: JSON.stringify({ note, email }),
      });
      
      const result = await res.json();
      
      if (result.success || result.status === 'success') {
        setStatus("success");
        setNote("");
        setEmail("");
        
        setTimeout(() => setStatus("idle"), 5000);
      } else {
        setStatus("error");
      }
    } catch (error) {
      console.error("Error submitting note:", error);
      setStatus("error");
    }
  };

  return (
    <section className="napkin-wrapper">
      <div className="napkin">
        <h3>Napkin Notes</h3>
        
        {status === "success" ? (
          <div className="napkin-message animate-fade-in">
            Thanks! We got your note.
          </div>
        ) : (
          <form className="napkin-form" onSubmit={handleSubmit}>
            <textarea 
              className="napkin-textarea"
              placeholder="Scribble a note for the chef/barista..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              required
              disabled={status === "submitting"}
            />
            <input 
              type="email"
              className="napkin-input"
              placeholder="Email (for future discounts)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={status === "submitting"}
            />
            <button 
              type="submit" 
              className="napkin-submit"
              disabled={status === "submitting" || !note.trim()}
            >
              {status === "submitting" ? "Leaving note..." : "Leave on table"}
            </button>
            {status === "error" && (
              <div style={{color: 'red', textAlign: 'center', marginTop: '8px', fontSize: '0.9rem'}}>
                Failed to send note. Please check the Web App URL.
              </div>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
