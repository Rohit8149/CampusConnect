import React from 'react'
import Navbar from '../components/Navbar'
import HeroSection from '../components/landing/HeroSection'
import WhyCampusConnectSection from '../components/landing/WhyCampusConnectSection'
import FeatureSection from '../components/landing/FeatureSection'
import PublicFeedPreview from '../components/landing/PublicFeedPreview'
import InternshipPreview from '../components/landing/InternshipPreview'
import SkillsSection from '../components/landing/SkillsSection'
import SuggestedConnectionsPreview from '../components/landing/SuggestedConnectionsPreview'
import CTASection from '../components/landing/CTASection'
import Footer from '../components/Footer'

export default function LandingPage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <WhyCampusConnectSection />
      <FeatureSection />
      <PublicFeedPreview />
      <InternshipPreview />
      <SkillsSection />
      <SuggestedConnectionsPreview />
      <CTASection />
      <Footer />
    </main>
  )
}
