import React, { useEffect, useState, type FormEvent } from 'react';

interface ContactUsPageProps {
  onBack: () => void;
}

const glassPanelStyle: React.CSSProperties = {
  background: 'rgba(13, 18, 30, 0.46)',
  border: '1px solid rgba(255, 255, 255, 0.22)',
  boxShadow:
    'inset 0 1px 0 rgba(255, 255, 255, 0.28), 0 28px 70px rgba(4, 7, 15, 0.56)',
  backdropFilter: 'blur(28px) saturate(165%)',
  WebkitBackdropFilter: 'blur(28px) saturate(165%)',
};

const fieldStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 15px',
  borderRadius: '11px',
  background: 'rgba(255, 255, 255, 0.07)',
  border: '1px solid rgba(255, 255, 255, 0.18)',
  boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.2)',
  color: '#f8fafc',
  fontFamily: 'var(--font-sans)',
  fontSize: '13.5px',
  fontWeight: 500,
  outline: 'none',
};

export const ContactUsPage: React.FC<ContactUsPageProps> = ({ onBack }) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        backgroundColor: '#070a12',
        backgroundImage:
          "linear-gradient(125deg, rgba(6, 9, 17, 0.72) 0%, rgba(10, 15, 28, 0.44) 55%, rgba(6, 9, 17, 0.66) 100%), url('/media/cyberpunk2-bg.jpg')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 'clamp(18px, 2.8vw, 34px) clamp(20px, 4.2vw, 60px)',
        overflowY: 'auto',
        color: '#f8fafc',
        fontFamily: 'var(--font-sans)',
        cursor: 'auto',
      }}
    >
      {/* Top Bar */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '14px',
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          onClick={onBack}
          style={{
            ...glassPanelStyle,
            padding: '10px 20px',
            borderRadius: '999px',
            color: '#f8fafc',
            fontFamily: 'var(--font-sans)',
            fontWeight: 600,
            fontSize: '12px',
            letterSpacing: '0.06em',
            cursor: 'pointer',
          }}
        >
          &larr; Back to Controller
        </button>

        <div
          style={{
            ...glassPanelStyle,
            padding: '8px 16px',
            borderRadius: '999px',
            fontFamily: 'var(--font-sans)',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.14em',
            color: 'rgba(248, 250, 252, 0.86)',
            textTransform: 'uppercase',
          }}
        >
          ADVITIYA&apos;27 &bull; IIT ROPAR DESK
        </div>
      </div>

      {/* Main Glassmorphism Contact Composition */}
      <div
        className="fg-events-grid"
        style={{
          position: 'relative',
          zIndex: 10,
          width: '100%',
          maxWidth: '1060px',
          margin: 'auto',
          padding: '20px 0',
          display: 'grid',
          gridTemplateColumns: 'minmax(260px, 0.85fr) minmax(0, 1.15fr)',
          gap: 'clamp(18px, 2.8vw, 32px)',
          alignItems: 'stretch',
        }}
      >
        {/* Left: Editorial Info Glass Card */}
        <div
          style={{
            ...glassPanelStyle,
            borderRadius: '22px',
            padding: 'clamp(26px, 3vw, 38px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: '26px',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '11px',
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: '#90daff',
                textTransform: 'uppercase',
              }}
            >
              Contact &amp; Inquiries
            </div>

            <h1
              style={{
                margin: 0,
                fontFamily: 'var(--font-display)',
                fontWeight: 900,
                fontSize: 'clamp(26px, 2.8vw, 36px)',
                lineHeight: 1.08,
                letterSpacing: '-0.01em',
                color: '#ffffff',
              }}
            >
              Get in Touch
            </h1>

            <p
              style={{
                margin: '4px 0 0',
                fontSize: '14px',
                fontWeight: 400,
                lineHeight: 1.65,
                color: 'rgba(241, 245, 249, 0.8)',
              }}
            >
              Questions about competitions, workshops, campus stay, or partnerships? Reach out to
              the Advitiya organizing desk directly.
            </p>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              paddingTop: '18px',
              borderTop: '1px solid rgba(255, 255, 255, 0.16)',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'rgba(203, 213, 225, 0.72)',
                  marginBottom: '4px',
                }}
              >
                Official Email
              </div>
              <a
                href="mailto:advitiya@iitrpr.ac.in"
                style={{
                  fontSize: '14.5px',
                  fontWeight: 600,
                  color: '#ffffff',
                  textDecoration: 'none',
                }}
              >
                advitiya@iitrpr.ac.in
              </a>
            </div>

            <div>
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'rgba(203, 213, 225, 0.72)',
                  marginBottom: '4px',
                }}
              >
                Venue
              </div>
              <div style={{ fontSize: '14px', fontWeight: 500, color: '#f1f5f9' }}>
                Indian Institute of Technology Ropar, Punjab
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '10.5px',
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'rgba(203, 213, 225, 0.72)',
                  marginBottom: '4px',
                }}
              >
                Fest Schedule
              </div>
              <div style={{ fontSize: '14px', fontWeight: 500, color: '#f1f5f9' }}>
                12 – 14 February 2027
              </div>
            </div>
          </div>
        </div>

        {/* Right: Classy Frosted Glass Form Card */}
        <div
          style={{
            ...glassPanelStyle,
            borderRadius: '22px',
            padding: 'clamp(26px, 3vw, 38px)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          {submitted ? (
            <div
              style={{
                padding: '32px 24px',
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.24)',
                borderRadius: '16px',
                textAlign: 'center',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--font-display)',
                  fontWeight: 800,
                  fontSize: '18px',
                  color: '#ffffff',
                }}
              >
                Message Sent
              </div>
              <p style={{ margin: '10px 0 22px', fontSize: '14px', color: 'rgba(241, 245, 249, 0.85)', lineHeight: 1.55 }}>
                Thank you, {fullName}. Our coordination desk will reply to {email} shortly.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setFullName('');
                  setEmail('');
                  setSubject('');
                  setMessage('');
                }}
                style={{
                  padding: '11px 24px',
                  borderRadius: '999px',
                  background: '#ffffff',
                  color: '#090d18',
                  fontWeight: 700,
                  fontSize: '13px',
                  cursor: 'pointer',
                }}
              >
                Send Another Note
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div
                className="cp-form-row"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '14px',
                }}
              >
                <div>
                  <label
                    htmlFor="cp-name"
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: 'rgba(241, 245, 249, 0.9)',
                      marginBottom: '6px',
                    }}
                  >
                    Full Name
                  </label>
                  <input
                    id="cp-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    style={fieldStyle}
                  />
                </div>

                <div>
                  <label
                    htmlFor="cp-email"
                    style={{
                      display: 'block',
                      fontSize: '12px',
                      fontWeight: 600,
                      color: 'rgba(241, 245, 249, 0.9)',
                      marginBottom: '6px',
                    }}
                  >
                    Email Address
                  </label>
                  <input
                    id="cp-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    style={fieldStyle}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="cp-subject"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'rgba(241, 245, 249, 0.9)',
                    marginBottom: '6px',
                  }}
                >
                  Subject
                </label>
                <input
                  id="cp-subject"
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we help?"
                  style={fieldStyle}
                />
              </div>

              <div>
                <label
                  htmlFor="cp-message"
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 600,
                    color: 'rgba(241, 245, 249, 0.9)',
                    marginBottom: '6px',
                  }}
                >
                  Message
                </label>
                <textarea
                  id="cp-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your query or message..."
                  style={{ ...fieldStyle, resize: 'vertical' }}
                />
              </div>

              <div style={{ marginTop: '4px' }}>
                <button
                  type="submit"
                  style={{
                    padding: '13px 28px',
                    borderRadius: '11px',
                    background: 'rgba(255, 255, 255, 0.94)',
                    color: '#090d18',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 700,
                    fontSize: '13.5px',
                    letterSpacing: '0.02em',
                    cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
                  }}
                >
                  Send Message
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Bottom Caption */}
      <div
        style={{
          position: 'relative',
          zIndex: 10,
          fontSize: '11px',
          fontWeight: 500,
          letterSpacing: '0.14em',
          color: 'rgba(248, 250, 252, 0.6)',
          textTransform: 'uppercase',
        }}
      >
        ADVITIYA&apos;27 &bull; IIT ROPAR
      </div>
    </div>
  );
};
