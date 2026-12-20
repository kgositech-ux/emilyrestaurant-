import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import {
  PRIMARY_ADMIN_EMAIL,
  RESTAURANT_CONTACT,
  SOCIAL_CHANNELS,
} from '../utils/crmLogic';
import type { AppSection } from '../types';

interface FooterProps {
  onNavigate: (section: AppSection) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-[#E5E3DD] bg-[#F3F2EF]/60 mt-20">
      <div className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-3">
          <p className="font-editorial text-2xl font-semibold text-[#161816]">Emily Restaurant</p>
          <p className="text-sm text-[#575B56] leading-relaxed max-w-xs">
            Wood-fired seasonal dining, morning sourdough atelier, and intimate cellar tastings.
          </p>
          <p className="text-xs text-[#575B56]">{RESTAURANT_CONTACT.hours}</p>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#161816]">Contact Us</p>
          <ul className="space-y-2.5 text-sm text-[#575B56]">
            <li>
              <span className="block text-xs text-[#8A8E88]">Location</span>
              <span className="text-[#161816]">{RESTAURANT_CONTACT.location}</span>
            </li>
            <li>
              <span className="block text-xs text-[#8A8E88]">Phone / WhatsApp</span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={RESTAURANT_CONTACT.phoneHref}
                  className="font-mono tabular-nums text-[#161816] hover:text-[#1B4D3E] transition-colors"
                >
                  {RESTAURANT_CONTACT.phoneDisplay}
                </a>
                <a
                  href={RESTAURANT_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1B4D3E] hover:underline"
                >
                  <span>WhatsApp</span>
                  <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                </a>
              </div>
            </li>
            <li>
              <span className="block text-xs text-[#8A8E88]">Email Address</span>
              <a
                href={RESTAURANT_CONTACT.emailHref}
                className="text-[#161816] hover:text-[#1B4D3E] transition-colors break-all"
              >
                {RESTAURANT_CONTACT.email}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#161816]">Explore</p>
          <ul className="space-y-2 text-sm text-[#575B56]">
            <li>
              <button
                type="button"
                onClick={() => onNavigate('blog')}
                className="hover:text-[#1B4D3E] cursor-pointer"
              >
                Culinary Journal
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('leads')}
                className="hover:text-[#1B4D3E] cursor-pointer"
              >
                Submit Table or Event Lead
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('chat')}
                className="hover:text-[#1B4D3E] cursor-pointer"
              >
                Live Guest Concierge
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="hover:text-[#1B4D3E] cursor-pointer"
              >
                Member Account Settings
              </button>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-[#161816]">Follow Emily Restaurant</p>
          <ul className="space-y-2 text-sm text-[#575B56]">
            {SOCIAL_CHANNELS.map((channel) => (
              <li key={channel.id}>
                <a
                  href={channel.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#1B4D3E] transition-colors"
                >
                  <span>{channel.name}</span>
                  <span className="text-xs text-[#8A8E88]">({channel.handle})</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#E5E3DD]">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#575B56]">
          <span>Emily Restaurant · {RESTAURANT_CONTACT.location}</span>
          <span>Database Administration: {PRIMARY_ADMIN_EMAIL}</span>
        </div>
      </div>
    </footer>
  );
};
