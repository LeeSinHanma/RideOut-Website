import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import VideoStory from './components/VideoStory';
import TryIt from './components/TryIt';
import GetStarted from './components/GetStarted';
import AfterRide from './components/AfterRide';
import Plans from './components/Plans';
import Faq from './components/Faq';
import CtaSection from './components/CtaSection';
import Footer from './components/Footer';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import TermsOfServiceModal from './components/TermsOfServiceModal';
import AuthActionPage from './components/AuthActionPage';
import { usePhoneTilt } from './hooks/useFeel';

export default function App() {
  usePhoneTilt();
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isAuthActionOpen, setIsAuthActionOpen] = useState(false);
  const [authActionInitialMode, setAuthActionInitialMode] = useState(null);

  // Check URL path/hash on load and state changes for direct link navigation
  useEffect(() => {
    const checkRoute = () => {
      const path = window.location.pathname.toLowerCase();
      const hash = window.location.hash.toLowerCase();
      const searchParams = new URLSearchParams(window.location.search);
      const modeParam = searchParams.get('mode');
      const oobCodeParam = searchParams.get('oobCode');

      // Auth Action Portal strictly requires an oobCode parameter from a valid Firebase email link
      const isAuthRoute = 
        path === '/verify' ||
        path === '/verify-email' ||
        path === '/reset-password' ||
        path === '/password-reset' ||
        path === '/auth/action' ||
        Boolean(modeParam);

      if (isAuthRoute && oobCodeParam) {
        if (path.includes('verify') || modeParam === 'verifyEmail') {
          setAuthActionInitialMode('verifyEmail');
        } else if (path.includes('reset') || modeParam === 'resetPassword') {
          setAuthActionInitialMode('resetPassword');
        }
        setIsAuthActionOpen(true);
      } else {
        setIsAuthActionOpen(false);
        
        // If user manually typed /verify or /reset-password without an oobCode, redirect address bar to '/'
        if (isAuthRoute && !oobCodeParam && window.history && window.history.replaceState) {
          window.history.replaceState(null, '', '/');
        }

        if (
          path === '/privacy' ||
          path === '/privacy-policy' ||
          path === '/privacy.html' ||
          hash === '#privacy'
        ) {
          setIsPrivacyOpen(true);
        } else if (
          path === '/terms' ||
          path === '/terms-of-service' ||
          path === '/terms.html' ||
          hash === '#terms'
        ) {
          setIsTermsOpen(true);
        }
      }
    };

    checkRoute();
    window.addEventListener('popstate', checkRoute);
    window.addEventListener('hashchange', checkRoute);
    return () => {
      window.removeEventListener('popstate', checkRoute);
      window.removeEventListener('hashchange', checkRoute);
    };
  }, []);

  const handleCloseAuthAction = () => {
    setIsAuthActionOpen(false);
    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '/');
    }
  };

  const handleOpenPrivacy = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsPrivacyOpen(true);
    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '/privacy');
    }
  };

  const handleClosePrivacy = () => {
    setIsPrivacyOpen(false);
    if (
      window.location.pathname === '/privacy' ||
      window.location.pathname === '/privacy-policy' ||
      window.location.hash === '#privacy'
    ) {
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', '/');
      }
    }
  };

  const handleOpenTerms = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    setIsTermsOpen(true);
    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '/terms');
    }
  };

  const handleCloseTerms = () => {
    setIsTermsOpen(false);
    if (
      window.location.pathname === '/terms' ||
      window.location.pathname === '/terms-of-service' ||
      window.location.hash === '#terms'
    ) {
      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', '/');
      }
    }
  };

  const handleSwitchToTerms = () => {
    setIsPrivacyOpen(false);
    setIsTermsOpen(true);
    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '/terms');
    }
  };

  const handleSwitchToPrivacy = () => {
    setIsTermsOpen(false);
    setIsPrivacyOpen(true);
    if (window.history && window.history.pushState) {
      window.history.pushState(null, '', '/privacy');
    }
  };

  // If landing on auth link (/verify, /reset-password, or ?mode=...&oobCode=...), render full screen AuthActionPage
  if (isAuthActionOpen) {
    return (
      <AuthActionPage 
        initialMode={authActionInitialMode} 
        onBackToHome={handleCloseAuthAction} 
      />
    );
  }

  return (
    <div id="top" className="bg-[#0F172A] min-h-screen text-[#DAE2FD] font-['Inter',sans-serif] selection:bg-[#0EA5E9] selection:text-white">
      <Header />

      <main id="main-content" tabIndex={-1} onPlayCapture={event => {
        event.currentTarget.querySelectorAll('audio, video').forEach(media => {
          if (media !== event.target) media.pause();
        });
      }}>
        <Hero />
        <VideoStory />
        <TryIt />
        <GetStarted />
        <AfterRide />
        <Plans />
        <Faq onPrivacyClick={handleOpenPrivacy} />
        <CtaSection />
      </main>

      <Footer 
        onPrivacyClick={handleOpenPrivacy} 
        onTermsClick={handleOpenTerms}
      />

      <PrivacyPolicyModal
        isOpen={isPrivacyOpen}
        onClose={handleClosePrivacy}
        onSwitchToTerms={handleSwitchToTerms}
      />

      <TermsOfServiceModal
        isOpen={isTermsOpen}
        onClose={handleCloseTerms}
        onSwitchToPrivacy={handleSwitchToPrivacy}
      />
    </div>
  );
}
