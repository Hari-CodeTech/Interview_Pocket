import React from 'react';
import { FaJava, FaReact, FaHtml5, FaCss3Alt } from 'react-icons/fa';
import { SiSpring, SiMysql, SiJavascript } from 'react-icons/si';

function AlgorithmLogo() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8 7L3.5 12L8 17"
        stroke="#FFA116"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 7L20.5 12L16 17"
        stroke="#FFA116"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="8.5" r="1.8" fill="#FFB84D" />
      <circle cx="12" cy="15.5" r="1.8" fill="#FF7A00" />
      <path d="M12 10.3V13.7" stroke="#FFB84D" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function SqlTerminalLogo() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="2.5"
        y="4"
        width="19"
        height="16"
        rx="3"
        stroke="#38BDF8"
        strokeWidth="1.9"
      />
      <path
        d="M6.5 9.5L9.5 12L6.5 14.5"
        stroke="#F29111"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 14.5H17"
        stroke="#38BDF8"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MockInterviewLogo() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="2.5"
        y="5.5"
        width="14"
        height="13"
        rx="2.5"
        stroke="#60A5FA"
        strokeWidth="1.9"
      />
      <path
        d="M16.5 10.2L21.5 7.4V16.6L16.5 13.8V10.2Z"
        stroke="#60A5FA"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="10.2" r="1.7" fill="#34D399" />
      <path
        d="M6.5 15C7.1 13.6 8.2 13 9.5 13C10.8 13 11.9 13.6 12.5 15"
        stroke="#34D399"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

const LOGO_RENDERERS = {
  'core-java': () => <FaJava size={28} color="#F89820" aria-hidden="true" />,
  'advanced-java': () => <SiSpring size={25} color="#6DB33F" aria-hidden="true" />,
  'html-css': () => (
    <div className="d-flex align-items-center justify-content-center" style={{ gap: '2px' }}>
      <FaHtml5 size={20} color="#E34F26" aria-hidden="true" />
      <FaCss3Alt size={20} color="#38BDF8" aria-hidden="true" />
    </div>
  ),
  frontend: () => (
    <div className="d-flex align-items-center justify-content-center" style={{ gap: '2px' }}>
      <FaHtml5 size={20} color="#E34F26" aria-hidden="true" />
      <SiJavascript size={17} color="#F7DF1E" aria-hidden="true" />
    </div>
  ),
  javascript: () => (
    <SiJavascript size={24} color="#F7DF1E" style={{ borderRadius: '4px' }} aria-hidden="true" />
  ),
  react: () => <FaReact size={28} color="#61DAFB" aria-hidden="true" />,
  mysql: () => <SiMysql size={30} color="#38BDF8" aria-hidden="true" />,
  'mysql-query-box': () => <SqlTerminalLogo />,
  'problem-solving': () => <AlgorithmLogo />,
  'mock-interview': () => <MockInterviewLogo />
};

/**
 * Renders a uniform 50x50px dark-navy (#17233F) container with the colourful brand logo for a learning module.
 */
export default function ModuleBrandLogo({ moduleKey }) {
  const renderLogo = LOGO_RENDERERS[moduleKey] || LOGO_RENDERERS['core-java'];

  return (
    <div
      className="d-flex align-items-center justify-content-center flex-shrink-0"
      style={{
        width: '50px',
        height: '50px',
        borderRadius: '12px',
        backgroundColor: '#17233F',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}
    >
      {renderLogo()}
    </div>
  );
}
