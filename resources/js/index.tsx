import '../css/index.css';
import './bootstrap';
import './i18n';
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import './lib/echo';
import { createRoot } from 'react-dom/client';
import { StrictMode } from "react";
import { ThemeProvider } from "@/context/ThemeContext";
import { AppWrapper } from "@/components/common/PageMeta";
import App from '@/app';
import { store } from "@/store";
import { Provider } from "react-redux";
import { Toaster } from 'sonner';
import AuthBootstrap from "@/components/auth/AuthBootstrap";

const root = createRoot(document.getElementById('app')!);

root.render(
  <StrictMode>
    <Provider store={store}>
      <AuthBootstrap />
      <ThemeProvider>
        <AppWrapper>
          <App />
        </AppWrapper>
        <Toaster
          richColors
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(10, 10, 10, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              color: '#fff',
            },
          }}
        />
      </ThemeProvider>
    </Provider>
  </StrictMode>
);
