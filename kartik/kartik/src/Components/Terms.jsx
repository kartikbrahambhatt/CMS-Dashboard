import React from "react";
import {
  FaFileContract,
  FaUserCheck,
  FaShieldAlt,
  FaCopyright,
  FaExclamationTriangle,
  FaLink,
  FaEdit,
  FaEnvelope
} from "react-icons/fa";

import "./Terms.css";

function Terms() {
  return (
    <div className="terms-page">

      {/* HEADER */}
      <div className="terms-header">

        <div className="terms-header-icon">
          <FaFileContract />
        </div>

        <div>
          <span className="terms-eyebrow">
            LEGAL INFORMATION
          </span>

          <h1>
            Terms & Conditions
          </h1>

          <p>
            Please read these terms carefully before using our platform.
          </p>
        </div>

      </div>


      {/* INTRODUCTION */}
      <div className="terms-card">

        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">01</span>

            <div>
              <h2>Introduction</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <p>
            Welcome to our platform. By accessing or using this website,
            dashboard, or any of the services provided through it, you agree
            to comply with and be bound by these Terms & Conditions.
          </p>

          <p>
            If you do not agree with any part of these terms, please do not
            use the platform or its services.
          </p>

        </div>


        {/* ACCEPTANCE */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">02</span>

            <div>
              <h2>Acceptance of Terms</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <div className="terms-info-box">
            <FaUserCheck />

            <p>
              By creating an account, logging into the platform, or using
              any available service, you confirm that you have read,
              understood, and accepted these Terms & Conditions.
            </p>
          </div>

        </div>


        {/* ACCOUNT */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">03</span>

            <div>
              <h2>User Accounts</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <p>
            Users may be required to provide accurate information when
            creating an account. You are responsible for keeping your
            account credentials secure and for all activities performed
            through your account.
          </p>

          <ul>
            <li>Provide accurate and updated account information.</li>
            <li>Keep your login credentials confidential.</li>
            <li>Do not share your account with unauthorized users.</li>
            <li>Notify the platform administrator if unauthorized access is suspected.</li>
          </ul>

        </div>


        {/* CONTENT */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">04</span>

            <div>
              <h2>Content & Information</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <p>
            The platform may contain blogs, insights, interviews, articles,
            images, and other informational content. This content is
            provided for general informational and educational purposes.
          </p>

          <p>
            Users should not assume that information available on the
            platform is a substitute for professional advice where such
            advice is required.
          </p>

        </div>


        {/* COPYRIGHT */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">05</span>

            <div>
              <h2>Intellectual Property</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <div className="terms-info-box gold-box">
            <FaCopyright />

            <p>
              Unless otherwise stated, the website design, interface,
              original content, graphics, logos, and other materials
              available on the platform are protected by applicable
              intellectual property laws.
            </p>
          </div>

          <p>
            You may not reproduce, distribute, modify, or commercially
            exploit protected content without appropriate permission.
          </p>

        </div>


        {/* PROHIBITED USE */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">06</span>

            <div>
              <h2>Prohibited Activities</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <p>
            Users agree not to misuse the platform or attempt to interfere
            with its normal operation.
          </p>

          <ul className="warning-list">
            <li>Attempt to gain unauthorized access to the system.</li>
            <li>Upload malicious files or harmful content.</li>
            <li>Use the platform for unlawful activities.</li>
            <li>Attempt to disrupt or damage platform services.</li>
            <li>Misrepresent your identity or affiliation.</li>
          </ul>

        </div>


        {/* SECURITY */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">07</span>

            <div>
              <h2>Security & Privacy</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <div className="terms-info-box">
            <FaShieldAlt />

            <p>
              We take reasonable measures to protect platform information
              and user accounts. However, no online system can guarantee
              complete security, and users should take appropriate steps
              to protect their own credentials and devices.
            </p>
          </div>

        </div>


        {/* THIRD PARTY */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">08</span>

            <div>
              <h2>Third-Party Links</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <div className="terms-info-box">
            <FaLink />

            <p>
              Our platform may contain links to external websites or
              services. We are not responsible for the content, security,
              availability, or policies of third-party websites.
            </p>
          </div>

        </div>


        {/* AVAILABILITY */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">09</span>

            <div>
              <h2>Service Availability</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <p>
            We aim to keep the platform available and functional, but
            temporary interruptions may occur due to maintenance,
            technical issues, updates, or circumstances beyond our
            reasonable control.
          </p>

        </div>


        {/* CHANGES */}
        <div className="terms-section">

          <div className="terms-section-title">
            <span className="terms-number">10</span>

            <div>
              <h2>Changes to These Terms</h2>
              <span className="terms-line"></span>
            </div>
          </div>

          <div className="terms-info-box gold-box">
            <FaEdit />

            <p>
              These Terms & Conditions may be updated from time to time.
              Changes will become effective when the updated terms are
              published on the platform.
            </p>
          </div>

        </div>


        {/* CONTACT */}
        <div className="terms-contact">

          <div className="terms-contact-icon">
            <FaEnvelope />
          </div>

          <div>
            <h3>Questions About These Terms?</h3>

            <p>
              If you have any questions or concerns regarding these
              Terms & Conditions, please contact the platform
              administrator.
            </p>
          </div>

        </div>


        {/* FOOTER NOTE */}
        <div className="terms-footer">

          <FaExclamationTriangle />

          <span>
            By continuing to use this platform, you acknowledge that
            you have read and agreed to these Terms & Conditions.
          </span>

        </div>

      </div>

    </div>
  );
}

export default Terms;