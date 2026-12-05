import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { AppLayout } from './components/layout/AppLayout';
import { HomePage } from './pages/HomePage';
import { LiveTranslatorPage } from './pages/LiveTranslatorPage';
import { LearnSignsPage } from './pages/LearnSignsPage';
import { SignDictionaryPage } from './pages/SignDictionaryPage';
import { PracticePage } from './pages/PracticePage';
import { CommunityPage } from './pages/CommunityPage';
import { AboutPage } from './pages/AboutPage';

export function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/translator" element={<LiveTranslatorPage />} />
            <Route path="/learn" element={<LearnSignsPage />} />
            <Route path="/dictionary" element={<SignDictionaryPage />} />
            <Route path="/practice" element={<PracticePage />} />
            <Route path="/community" element={<CommunityPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
