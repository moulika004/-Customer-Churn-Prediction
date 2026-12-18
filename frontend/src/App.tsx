import { useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { AnimatedBackground } from './components/AnimatedBackground';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { PageTransition } from './components/PageTransition';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { PredictPage } from './pages/PredictPage';
import { ResultsPage } from './pages/ResultsPage';
import { ModelsPage } from './pages/ModelsPage';
import { churnApi } from './services/api';
import type { CustomerInput, PageId, PredictionResponse } from './types/churn';

const DEFAULT_CUSTOMER: CustomerInput = {
  gender: 'Female',
  SeniorCitizen: 0,
  Partner: 'No',
  Dependents: 'No',
  tenure: 12,
  PhoneService: 'Yes',
  MultipleLines: 'No',
  InternetService: 'Fiber optic',
  OnlineSecurity: 'No',
  OnlineBackup: 'No',
  DeviceProtection: 'No',
  TechSupport: 'No',
  StreamingTV: 'Yes',
  StreamingMovies: 'No',
  Contract: 'Month-to-month',
  PaperlessBilling: 'Yes',
  PaymentMethod: 'Electronic check',
  MonthlyCharges: 79.85,
  TotalCharges: 958.2,
};

export function App() {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [customerInput] = useState<CustomerInput>(DEFAULT_CUSTOMER);
  const [predictionResult, setPredictionResult] = useState<PredictionResponse | null>(
    null
  );

  useEffect(() => {
    churnApi
      .getHealth()
      .then((res) => setApiOnline(res.status === 'ok' && res.model_loaded))
      .catch(() => setApiOnline(false));
  }, []);

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePredictionComplete = (
    _input: CustomerInput,
    result: PredictionResponse
  ) => {
    setPredictionResult(result);
    handleNavigate('results');
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <AnimatedBackground />

      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        apiOnline={apiOnline}
        hasPrediction={predictionResult !== null}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {activePage === 'home' && (
            <PageTransition key="home">
              <HomePage onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {activePage === 'dashboard' && (
            <PageTransition key="dashboard">
              <DashboardPage />
            </PageTransition>
          )}

          {activePage === 'predict' && (
            <PageTransition key="predict">
              <PredictPage
                initialInput={customerInput}
                onPredictionComplete={handlePredictionComplete}
              />
            </PageTransition>
          )}

          {activePage === 'results' && (
            <PageTransition key="results">
              <ResultsPage result={predictionResult} onNavigate={handleNavigate} />
            </PageTransition>
          )}

          {activePage === 'models' && (
            <PageTransition key="models">
              <ModelsPage />
            </PageTransition>
          )}
        </AnimatePresence>
      </main>

      <Footer onNavigate={handleNavigate} />
    </div>
  );
}

export default App;
