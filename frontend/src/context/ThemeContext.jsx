import {
  createContext,
  useContext,
  useState,
  useEffect,
} from 'react';

import { fetchTenantDetails } from '../services/tenantService';

const ThemeContext = createContext(null);

const defaultTheme = {
  primaryColor: '#2563eb',
  secondaryColor: '#ffffff',
  primaryHover: '#1d4ed8',
  backgroundColor: '#ffffff',
  textColor: '#1f2937',
  logo: '',
  companyName: '',
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(defaultTheme);
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const hostname = window.location.hostname.toLowerCase();

    const isTenantSubdomain =
      hostname.endsWith('.localhost') ||
      hostname.endsWith('.localtest.me');

    if (!isTenantSubdomain) {
      return;
    }

    let isMounted = true;

    const loadTenantTheme = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await fetchTenantDetails();

        if (!isMounted) return;

        const branding = data.branding || {};

        setTenant(data);

        setTheme({
          primaryColor:
            branding.primaryColor || defaultTheme.primaryColor,

          secondaryColor:
            branding.secondaryColor || defaultTheme.secondaryColor,

          logo:
            branding.logoUrl || defaultTheme.logo,

          companyName:
            data.organizationName || defaultTheme.companyName,

          primaryHover: defaultTheme.primaryHover,
          backgroundColor: defaultTheme.backgroundColor,
          textColor: defaultTheme.textColor,
        });
      } catch (err) {
        if (isMounted) {
          setError(err.message);
          setTheme(defaultTheme);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadTenantTheme();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty(
      '--primary-color',
      theme.primaryColor
    );

    document.documentElement.style.setProperty(
      '--secondary-color',
      theme.secondaryColor
    );

    document.documentElement.style.setProperty(
      '--primary-hover',
      theme.primaryHover
    );

    document.documentElement.style.setProperty(
      '--background-color',
      theme.backgroundColor
    );

    document.documentElement.style.setProperty(
      '--text-color',
      theme.textColor
    );
  }, [theme]);

  return (
    <ThemeContext.Provider
      value={{
        theme,
        tenant,
        loading,
        error,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error(
      'useTheme must be used within a ThemeProvider'
    );
  }

  return context;
}