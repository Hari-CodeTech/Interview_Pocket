import React from 'react';
import { useTheme } from '../../context/ThemeContext';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle({ className = '' }) {
  const { toggleTheme, isDark } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      className={`btn btn-sm rounded-circle d-inline-flex align-items-center justify-content-center border ${className}`}
      style={{
        width: '36px',
        height: '36px',
        backgroundColor: 'var(--bg-card)',
        borderColor: isDark ? 'rgba(212, 160, 23, 0.4)' : 'var(--border-color)',
        color: isDark ? '#D4A017' : '#14213D',
        transition: 'all 0.2s ease'
      }}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
      aria-label="Toggle Dark and Light theme"
    >
      {isDark ? (
        <Sun size={17} color="#D4A017" />
      ) : (
        <Moon size={17} color="#14213D" />
      )}
    </button>
  );
}
