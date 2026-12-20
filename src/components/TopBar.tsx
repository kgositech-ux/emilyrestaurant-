import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Database, LogIn, LogOut, Menu, User, X } from 'lucide-react';
import type { AppSection } from '../types';
import { formatAuthUserDisplay } from '../utils/crmLogic';

interface TopBarProps {
  activeSection: AppSection;
  onNavigate: (section: AppSection) => void;
  isAuthenticated: boolean;
  userEmail: string | null;
  userName: string | null;
  userPhotoUrl: string | null;
  isAdmin: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'blog', label: 'Journal' },
  { id: 'leads', label: 'Add Lead' },
  { id: 'chat', label: 'Live Chat' },
  { id: 'account', label: 'Account' },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  onNavigate,
  isAuthenticated,
  userEmail,
  userName,
  userPhotoUrl,
  isAdmin,
  onSignIn,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authMenuOpen, setAuthMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const authMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAvatarFailed(false);
  }, [userPhotoUrl]);

  useEffect(() => {
    if (!authMenuOpen) return;
    const handleOutsideClick = (event: MouseEvent) => {
      if (authMenuRef.current && !authMenuRef.current.contains(event.target as Node)) {
        setAuthMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setAuthMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('keydown', handleEscape);
    };
  }, [authMenuOpen]);

  const handleSelect = (section: AppSection) => {
    onNavigate(section);
    setMobileOpen(false);
    setAuthMenuOpen(false);
  };

  const isDatabaseActive = activeSection === 'admin';

  const handleDatabaseToggle = () => {
    handleSelect(isDatabaseActive ? 'blog' : 'admin');
  };

  const userDisplay = formatAuthUserDisplay({
    displayName: userName,
    email: userEmail,
  });

  const renderUserAvatar = () => {
    if (userPhotoUrl && !avatarFailed) {
      return (
        <img
          src={userPhotoUrl}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setAvatarFailed(true)}
          className="w-5 h-5 rounded-full object-cover shrink-0 border border-[#E5E3DD]"
        />
      );
    }
    return (
      <span
        aria-hidden="true"
        className="w-5 h-5 rounded-full bg-[#1B4D3E] text-white text-[10px] font-semibold flex items-center justify-center shrink-0"
      >
        {userDisplay.initials}
      </span>
    );
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F7]/70 backdrop-blur-md backdrop-saturate-150 border-b border-[#E5E3DD]/75 shadow-[0_4px_24px_rgba(22,24,22,0.05)]">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Logo Mark + Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('blog')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 text-[#161816] hover:text-[#1B4D3E] transition-colors cursor-pointer"
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-lg bg-[#1B4D3E] text-[#FAF9F7] flex items-center justify-center shrink-0"
          >
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 4v16" />
              <path d="M7 4h9" />
              <path d="M7 12h7" />
              <path d="M7 20h9" />
            </svg>
          </span>
          <span className="font-editorial text-2xl font-semibold tracking-tight">
            Emily Restaurant
          </span>
        </button>

        {/* Zone 2: Clean single-line menu bar */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#1B4D3E] border-[#1B4D3E]'
                    : 'text-[#575B56] border-transparent hover:text-[#161816]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Signed-in profile badge, Database & Auth controls next to menu bar */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isAuthenticated && (
            <div ref={authMenuRef} className="relative hidden md:block">
              <button
                type="button"
                aria-haspopup="menu"
                aria-expanded={authMenuOpen}
                aria-label={`Profile badge for ${userDisplay.primaryLabel}`}
                title={`${userDisplay.primaryLabel} (${userDisplay.secondaryLabel}) · ${
                  isAdmin ? 'Admin' : 'Member'
                }`}
                onClick={() => setAuthMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-[#161816] bg-white/85 border border-[#E5E3DD] rounded-lg hover:bg-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:translate-y-0 whitespace-nowrap shrink-0 max-w-[260px] cursor-pointer"
              >
                {renderUserAvatar()}
                <span className="truncate font-semibold">{userDisplay.primaryLabel}</span>
                <span aria-hidden="true" className="text-[#8A8E88]">
                  ·
                </span>
                <span className="text-[11px] font-medium text-[#1B4D3E] shrink-0">
                  {isAdmin ? 'Admin' : 'Member'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-[#575B56] shrink-0 transition-transform duration-200 ${
                    authMenuOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {authMenuOpen && (
                <div
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 mt-2 w-64 bg-white/95 backdrop-blur-md border border-[#E5E3DD] rounded-xl shadow-md p-2 z-50"
                >
                  <div className="px-3 py-2 border-b border-[#E5E3DD] space-y-0.5">
                    <p className="text-xs font-semibold text-[#161816] truncate">
                      {userDisplay.primaryLabel}
                    </p>
                    <p className="text-[11px] text-[#575B56] truncate">
                      {userDisplay.secondaryLabel}
                    </p>
                    <p className="text-[11px] font-medium text-[#1B4D3E]">
                      {isAdmin ? 'Administrator' : 'Member Account'}
                    </p>
                  </div>
                  <div className="pt-1.5 space-y-1">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleSelect('account')}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#161816] rounded-lg hover:bg-[#F3F2EF] transition-colors text-left cursor-pointer"
                    >
                      <User className="w-3.5 h-3.5 text-[#575B56]" aria-hidden="true" />
                      <span>My Account Settings</span>
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAuthMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-[#B91C1C] rounded-lg hover:bg-[#FEF2F2] transition-colors text-left cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            aria-pressed={isDatabaseActive}
            onClick={handleDatabaseToggle}
            className={`hidden md:inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xs active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer ${
              isDatabaseActive
                ? 'bg-[#1B4D3E]/10 text-[#1B4D3E] border-[#1B4D3E]/40'
                : 'bg-white/80 text-[#161816] border-[#E5E3DD] hover:bg-white'
            }`}
          >
            <Database className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Database</span>
          </button>

          {!isAuthenticated && (
            <button
              type="button"
              onClick={onSignIn}
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#1B4D3E] rounded-lg hover:bg-[#143A2F] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm active:translate-y-0 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sign Up / Log In</span>
            </button>
          )}

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-[#161816] hover:bg-[#F3F2EF] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#E5E3DD] bg-[#FAF9F7] px-6 py-4 space-y-2">
          {isAuthenticated && (
            <div className="flex items-center justify-between gap-2.5 px-3 py-2.5 mb-2 bg-white border border-[#E5E3DD] rounded-lg">
              <div className="flex items-center gap-2.5 min-w-0">
                {renderUserAvatar()}
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#161816] truncate">
                    {userDisplay.primaryLabel}
                  </p>
                  <p className="text-[11px] text-[#575B56] truncate">
                    {userDisplay.secondaryLabel}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-medium text-[#1B4D3E] shrink-0">
                {isAdmin ? 'Admin' : 'Member'}
              </span>
            </div>
          )}

          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                activeSection === item.id
                  ? 'bg-[#1B4D3E]/10 text-[#1B4D3E]'
                  : 'text-[#575B56] hover:bg-[#F3F2EF]'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={isDatabaseActive}
            onClick={handleDatabaseToggle}
            className={`flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
              isDatabaseActive
                ? 'bg-[#1B4D3E]/10 text-[#1B4D3E]'
                : 'text-[#575B56] hover:bg-[#F3F2EF]'
            }`}
          >
            <Database className="w-4 h-4" aria-hidden="true" />
            <span>Database &amp; Analytics</span>
          </button>
          <div className="pt-2 border-t border-[#E5E3DD]">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  onSignOut();
                  setMobileOpen(false);
                }}
                className="w-full px-4 py-2.5 text-sm font-medium text-[#B91C1C] bg-white border border-[#E5E3DD] rounded-lg text-left"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onSignIn();
                  setMobileOpen(false);
                }}
                className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#1B4D3E] rounded-lg"
              >
                Sign Up / Log In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
