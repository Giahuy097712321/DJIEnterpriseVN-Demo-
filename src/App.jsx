import React from 'react';
import Navigation from './components/Header/Navigation/navigation';
import Banner from './components/Banner/banner';
import Industries from './components/Industries/industries';
import CaseStudyVideos from './components/CaseStudyVideos/case_study_videos';
import Updates from './components/Updates/updates';
import Discover from './components/Discover/discover';
import SocialMedia from './components/SocialMedia/social_media';
import Footer from './components/Footer/footer.jsx';
import PreFooter from './components/PreFooter/pre_footer';

function App() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <Banner />
      
      <main>
        <Industries />
        <CaseStudyVideos />
        <Updates />
        <Discover />
        <SocialMedia />

        
        {/* Phần Pre-Footer */}
        <PreFooter />
      </main>
              <Footer />
    </div>
  )
}

export default App;