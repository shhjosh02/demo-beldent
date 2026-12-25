import React from 'react';
import { Navbar } from '../components/Navbar';
import { HeroBelDent } from '../components/HeroBelDent';
import { ClinicGallery } from '../components/ClinicGallery';
import { SpecialtiesList } from '../components/SpecialtiesList';
import { ReviewsBand } from '../components/ReviewsBand';
import { ClaraConsole } from '../components/ClaraConsole';
import { ClinicFooter } from '../components/ClinicFooter';

export const LandingPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-[#F6F9FA] text-[#0B1F2E]">
      <Navbar />
      <main>
        <HeroBelDent />
        <ClinicGallery />
        <SpecialtiesList />
        <ReviewsBand />
        <ClaraConsole />
      </main>
      <ClinicFooter />
    </div>
  );
};
