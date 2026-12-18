import React from "react";

export default function PublicLandingPage({ onGetStarted, onLogin }) {
  return (
    <div className="landing-page">
      <style>{`
        * {
          box-sizing: border-box;
        }

        .landing-page {
          min-height: 100vh;
          background: #080b16;
          color: #f8fafc;
          font-family: Inter, ui-sans-serif, system-ui, sans-serif;
          overflow: hidden;
        }

        .landing-container {
          width: min(1160px, 90%);
          margin: auto;
        }

        .landing-nav {
          height: 82px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .landing-logo {
          display: flex;
          align-items: center;
          gap: 11px;
          font-size: 19px;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .landing-logo-icon {
          width: 39px;
          height: 39px;
          border-radius: 12px;
          display: grid;
          place-items: center;
          background: linear-gradient(135deg, #8b5cf6, #4f46e5);
          font-size: 20px;
        }

        .landing-nav-actions {
          display: flex;
          align-items: center;
          gap: 24px;
        }

        .landing-login {
          background: transparent;
          border: none;
          color: #cbd5e1;
          font-size: 14px;
          cursor: pointer;
        }

        .landing-login:hover {
          color: white;
        }

        .landing-button {
          border: none;
          border-radius: 10px;
          padding: 13px 21px;
          background: linear-gradient(135deg, #8b5cf6, #6366f1);
          color: white;
          font-size: 14px;
          font-weight: 650;
          cursor: pointer;
          transition: 0.2s ease;
          box-shadow: 0 8px 28px rgba(99,102,241,0.2);
        }

        .landing-button:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 32px rgba(99,102,241,0.35);
        }

        .landing-hero {
          position: relative;
          text-align: center;
          padding: 105px 0 85px;
        }

        .landing-glow {
          position: absolute;
          width: 520px;
          height: 360px;
          top: 25px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(109, 40, 217, 0.17);
          filter: blur(110px);
          pointer-events: none;
        }

        .landing-badge {
          position: relative;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 14px;
          border: 1px solid rgba(167,139,250,0.25);
          background: rgba(139,92,246,0.09);
          color: #c4b5fd;
          border-radius: 30px;
          font-size: 12px;
          margin-bottom: 27px;
        }

        .landing-hero h1 {
          position: relative;
          max-width: 850px;
          margin: auto;
          font-size: clamp(39px, 6vw, 67px);
          line-height: 1.12;
          letter-spacing: -2.8px;
          font-weight: 800;
        }

        .landing-gradient-text {
          background: linear-gradient(90deg, #c4b5fd, #818cf8, #67e8f9);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
        }

        .landing-hero-description {
          position: relative;
          max-width: 690px;
          margin: 25px auto 0;
          color: #94a3b8;
          font-size: 17px;
          line-height: 1.8;
        }

        .landing-hero-actions {
          position: relative;
          display: flex;
          justify-content: center;
          gap: 14px;
          margin-top: 34px;
          flex-wrap: wrap;
        }

        .landing-secondary-button {
          padding: 13px 22px;
          border-radius: 10px;
          border: 1px solid #334155;
          background: rgba(255,255,255,0.03);
          color: #e2e8f0;
          font-size: 14px;
          cursor: pointer;
        }

        .landing-secondary-button:hover {
          background: rgba(255,255,255,0.08);
        }

        .landing-trust-text {
          position: relative;
          margin-top: 20px;
          color: #64748b;
          font-size: 12px;
        }

        .landing-preview {
          position: relative;
          max-width: 900px;
          margin: 5px auto 0;
          padding: 13px;
          border: 1px solid rgba(148,163,184,0.18);
          border-radius: 18px;
          background: linear-gradient(145deg, #151a2c, #0e1220);
          box-shadow: 0 30px 100px rgba(0,0,0,0.4);
        }

        .landing-preview-top {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 8px 16px;
          border-bottom: 1px solid rgba(255,255,255,0.07);
        }

        .landing-dot {
          width: 9px;
          height: 9px;
          border-radius: 50%;
          background: #475569;
        }

        .landing-preview-content {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
          padding: 20px 8px 8px;
          text-align: left;
        }

        .landing-preview-card {
          padding: 21px;
          border: 1px solid rgba(148,163,184,0.12);
          border-radius: 13px;
          background: rgba(255,255,255,0.025);
        }

        .landing-preview-label {
          color: #94a3b8;
          font-size: 12px;
        }

        .landing-score {
          margin-top: 12px;
          font-size: 42px;
          font-weight: 800;
          color: #a78bfa;
        }

        .landing-score small {
          font-size: 14px;
          color: #64748b;
        }

        .landing-skill {
          display: inline-block;
          padding: 7px 10px;
          margin: 12px 5px 0 0;
          border-radius: 7px;
          background: rgba(99,102,241,0.12);
          color: #c4b5fd;
          font-size: 11px;
        }

        .landing-section {
          padding: 85px 0;
        }

        .landing-section-heading {
          text-align: center;
          max-width: 680px;
          margin: 0 auto 45px;
        }

        .landing-section-heading h2 {
          font-size: clamp(28px, 4vw, 40px);
          letter-spacing: -1px;
          margin: 0 0 14px;
        }

        .landing-section-heading p {
          color: #94a3b8;
          line-height: 1.8;
          font-size: 15px;
        }

        .landing-feature-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 18px;
        }

        .landing-feature-card {
          padding: 27px;
          border: 1px solid rgba(148,163,184,0.13);
          border-radius: 15px;
          background: linear-gradient(145deg, #12182a, #0d1220);
          transition: 0.25s ease;
        }

        .landing-feature-card:hover {
          transform: translateY(-5px);
          border-color: rgba(139,92,246,0.45);
        }

        .landing-feature-icon {
          width: 45px;
          height: 45px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: rgba(139,92,246,0.13);
          font-size: 21px;
          margin-bottom: 20px;
        }

        .landing-feature-card h3 {
          font-size: 17px;
          margin: 0 0 11px;
        }

        .landing-feature-card p {
          color: #94a3b8;
          font-size: 13px;
          line-height: 1.8;
          margin: 0;
        }

        .landing-how {
          background: rgba(255,255,255,0.018);
          border-top: 1px solid rgba(255,255,255,0.05);
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .landing-steps {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 25px;
        }

        .landing-step {
          text-align: center;
          padding: 25px 18px;
        }

        .landing-step-number {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          margin: 0 auto 18px;
          border-radius: 50%;
          background: rgba(139,92,246,0.15);
          color: #c4b5fd;
          font-size: 17px;
          font-weight: 750;
        }

        .landing-step h3 {
          font-size: 17px;
          margin-bottom: 10px;
        }

        .landing-step p {
          color: #94a3b8;
          font-size: 13px;
          line-height: 1.8;
        }

        .landing-cta {
          text-align: center;
          padding: 65px 25px;
          border: 1px solid rgba(139,92,246,0.2);
          border-radius: 20px;
          background: radial-gradient(ellipse at top, rgba(109,40,217,0.18), transparent 70%), #111629;
        }

        .landing-cta h2 {
          font-size: clamp(27px, 4vw, 38px);
          margin: 0 0 14px;
        }

        .landing-cta p {
          color: #94a3b8;
          font-size: 14px;
          margin-bottom: 27px;
          line-height: 1.7;
        }

        .landing-footer {
          padding: 30px 0;
          margin-top: 75px;
          border-top: 1px solid rgba(255,255,255,0.07);
          color: #64748b;
          font-size: 12px;
          text-align: center;
        }

        @media (max-width: 750px) {
          .landing-hero {
            padding: 75px 0 55px;
          }

          .landing-hero h1 {
            letter-spacing: -1.5px;
          }

          .landing-feature-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .landing-steps {
            grid-template-columns: 1fr;
            gap: 5px;
          }
        }

        @media (max-width: 520px) {
          .landing-logo {
            font-size: 15px;
          }

          .landing-logo-icon {
            width: 34px;
            height: 34px;
          }

          .landing-nav-actions {
            gap: 12px;
          }

          .landing-nav .landing-button {
            padding: 10px 13px;
            font-size: 12px;
          }

          .landing-feature-grid,
          .landing-preview-content {
            grid-template-columns: 1fr;
          }

          .landing-section {
            padding: 60px 0;
          }
        }
      `}</style>

      <header className="landing-container landing-nav">
        <div className="landing-logo">
          <div className="landing-logo-icon">✦</div>
          <span>AI Career Copilot</span>
        </div>

        <div className="landing-nav-actions">
          <button className="landing-login" onClick={onLogin}>
            Login
          </button>
          <button className="landing-button" onClick={onGetStarted}>
            Get Started →
          </button>
        </div>
      </header>

      <main>
        <section className="landing-container landing-hero">
          <div className="landing-glow" />

          <div className="landing-badge">
            ✦ Your AI-powered career workspace
          </div>

          <h1>
            Build a stronger resume.
            <br />
            <span className="landing-gradient-text">
              Move your career forward.
            </span>
          </h1>

          <p className="landing-hero-description">
            Make your job preparation more organized with an AI resume
            analyzer, ATS-style resume insights, skill gap identification,
            job matching, and career tracking — all in one workspace.
          </p>

          <div className="landing-hero-actions">
            <button className="landing-button" onClick={onGetStarted}>
              Get Started for Free →
            </button>

            <button className="landing-secondary-button" onClick={onLogin}>
              I already have an account
            </button>
          </div>

          <p className="landing-trust-text">
            Analyze your resume · Understand your skills · Track your progress
          </p>

          <div className="landing-preview">
            <div className="landing-preview-top">
              <span className="landing-dot" />
              <span className="landing-dot" />
              <span className="landing-dot" />
            </div>

            <div className="landing-preview-content">
              <div className="landing-preview-card">
                <div className="landing-preview-label">
                  Resume Analysis Preview
                </div>
                <div className="landing-score">
                  AI <small>powered insights</small>
                </div>
                <p className="landing-preview-label">
                  Review your resume content, detected skills, and
                  ATS-style analysis.
                </p>
              </div>

              <div className="landing-preview-card">
                <div className="landing-preview-label">
                  Skills Overview
                </div>
                <div style={{ marginTop: 12, fontWeight: 650 }}>
                  Understand your skill profile
                </div>
                <span className="landing-skill">Programming</span>
                <span className="landing-skill">Frontend</span>
                <span className="landing-skill">Backend</span>
                <span className="landing-skill">Core CS</span>
                <span className="landing-skill">Tools</span>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section">
          <div className="landing-container">
            <div className="landing-section-heading">
              <h2>
                Everything you need for your
                <span className="landing-gradient-text"> career journey</span>
              </h2>
              <p>
                From understanding your resume to organizing your job search,
                use one workspace to manage important parts of your career
                preparation.
              </p>
            </div>

            <div className="landing-feature-grid">
              <div className="landing-feature-card">
                <div className="landing-feature-icon">📄</div>
                <h3>AI Resume Analyzer</h3>
                <p>
                  Upload your resume and receive an analysis of its content,
                  detected skills, and an ATS-style score to help identify
                  areas that may need improvement.
                </p>
              </div>

              <div className="landing-feature-card">
                <div className="landing-feature-icon">🎯</div>
                <h3>Skill Identification</h3>
                <p>
                  Discover skills detected in your resume and understand
                  different skill categories to help evaluate your current
                  profile.
                </p>
              </div>

              <div className="landing-feature-card">
                <div className="landing-feature-icon">🧠</div>
                <h3>AI Career Assistant</h3>
                <p>
                  Get AI-powered assistance with career-related questions,
                  resume improvement, and your job preparation journey.
                </p>
              </div>

              <div className="landing-feature-card">
                <div className="landing-feature-icon">📚</div>
                <h3>Learning Progress Tracker</h3>
                <p>
                  Organize learning topics, track completed tasks, and monitor
                  your progress as you develop technical skills.
                </p>
              </div>

              <div className="landing-feature-card">
                <div className="landing-feature-icon">💼</div>
                <h3>Job Description Matching</h3>
                <p>
                  Compare your resume against job descriptions to explore
                  relevant skills and identify potential gaps.
                </p>
              </div>

              <div className="landing-feature-card">
                <div className="landing-feature-icon">📊</div>
                <h3>Job Application Tracker</h3>
                <p>
                  Keep your job applications organized and monitor their
                  progress from one convenient dashboard.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section landing-how">
          <div className="landing-container">
            <div className="landing-section-heading">
              <h2>Get started in three simple steps</h2>
              <p>
                Bring your resume, career preparation, and job search
                activities into one organized workspace.
              </p>
            </div>

            <div className="landing-steps">
              <div className="landing-step">
                <div className="landing-step-number">01</div>
                <h3>Create your account</h3>
                <p>
                  Sign up and access your personal AI Career Copilot
                  workspace.
                </p>
              </div>

              <div className="landing-step">
                <div className="landing-step-number">02</div>
                <h3>Analyze your resume</h3>
                <p>
                  Upload your resume to explore its analysis, detected skills,
                  and improvement insights.
                </p>
              </div>

              <div className="landing-step">
                <div className="landing-step-number">03</div>
                <h3>Organize your journey</h3>
                <p>
                  Track learning progress, explore job matches, and manage
                  your applications.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-container">
          <div className="landing-cta">
            <h2>
              Take the next step in your
              <span className="landing-gradient-text"> career journey.</span>
            </h2>
            <p>
              Start organizing your resume, skills, learning, and job
              applications with AI Career Copilot.
            </p>
            <button className="landing-button" onClick={onGetStarted}>
              Create Your Account →
            </button>
          </div>
        </section>
      </main>

      <footer className="landing-container landing-footer">
        © {new Date().getFullYear()} AI Career Copilot. Built to support
        your career journey.
      </footer>
    </div>
  );
}