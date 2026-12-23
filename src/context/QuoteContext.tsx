import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CustomerDetails, InvitationSuite, OrderCustomization, QuoteDraft } from '../types';
import { CATALOGUE, getSuiteById } from '../utils/catalogue';
import { createDefaultCustomization, generateQuoteId } from '../utils/pricing';
import { clearDraft, loadDraft, saveDraft } from '../utils/storage';

interface QuoteContextValue {
  quoteId: string;
  selectedSuite: InvitationSuite;
  customization: OrderCustomization;
  customer: CustomerDetails;
  hasSavedDraft: boolean;
  selectSuite: (suite: InvitationSuite, preserveWeddingInfo?: boolean) => void;
  updateCustomization: (patch: Partial<OrderCustomization>) => void;
  updateCustomer: (patch: Partial<CustomerDetails>) => void;
  resetDraft: (suite?: InvitationSuite) => void;
  regenerateQuoteId: () => void;
}

const EMPTY_CUSTOMER: CustomerDetails = {
  fullName: '',
  phone: '',
  email: '',
  city: '',
  deliveryAddress: '',
  notes: '',
};

const QuoteContext = createContext<QuoteContextValue | null>(null);

function getInitialDraft(): { draft: QuoteDraft; restored: boolean } {
  const existing = loadDraft();
  if (existing && getSuiteById(existing.customization.suiteId)) {
    return { draft: existing, restored: true };
  }
  const defaultSuite = CATALOGUE[0];
  return {
    draft: {
      quoteId: generateQuoteId(),
      createdAt: new Date().toISOString(),
      customization: createDefaultCustomization(defaultSuite, 100),
      customer: { ...EMPTY_CUSTOMER },
    },
    restored: false,
  };
}

export function QuoteProvider({ children }: { children: ReactNode }) {
  const [{ draft, restored }, setState] = useState(getInitialDraft);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  const selectedSuite = useMemo(
    () => getSuiteById(draft.customization.suiteId) ?? CATALOGUE[0],
    [draft.customization.suiteId]
  );

  const selectSuite = useCallback((suite: InvitationSuite, preserveWeddingInfo = true) => {
    setState((prev) => {
      const defaults = createDefaultCustomization(suite, prev.draft.customization.quantity);
      const nextCustom: OrderCustomization = preserveWeddingInfo
        ? {
            ...defaults,
            coupleNames:
              prev.draft.customization.coupleNames ===
              getSuiteById(prev.draft.customization.suiteId)?.sampleCouple
                ? suite.sampleCouple
                : prev.draft.customization.coupleNames,
            weddingDate:
              prev.draft.customization.weddingDate ===
              getSuiteById(prev.draft.customization.suiteId)?.sampleDate
                ? suite.sampleDate
                : prev.draft.customization.weddingDate,
            weddingTime:
              prev.draft.customization.weddingTime ===
              getSuiteById(prev.draft.customization.suiteId)?.sampleTime
                ? suite.sampleTime
                : prev.draft.customization.weddingTime,
            venueName:
              prev.draft.customization.venueName ===
              getSuiteById(prev.draft.customization.suiteId)?.sampleVenue
                ? suite.sampleVenue
                : prev.draft.customization.venueName,
            venueLocation:
              prev.draft.customization.venueLocation ===
              getSuiteById(prev.draft.customization.suiteId)?.sampleLocation
                ? suite.sampleLocation
                : prev.draft.customization.venueLocation,
          }
        : defaults;

      return {
        restored: true,
        draft: {
          ...prev.draft,
          customization: nextCustom,
        },
      };
    });
  }, []);

  const updateCustomization = useCallback((patch: Partial<OrderCustomization>) => {
    setState((prev) => ({
      restored: true,
      draft: {
        ...prev.draft,
        customization: {
          ...prev.draft.customization,
          ...patch,
        },
      },
    }));
  }, []);

  const updateCustomer = useCallback((patch: Partial<CustomerDetails>) => {
    setState((prev) => ({
      restored: true,
      draft: {
        ...prev.draft,
        customer: {
          ...prev.draft.customer,
          ...patch,
        },
      },
    }));
  }, []);

  const resetDraft = useCallback((suite?: InvitationSuite) => {
    clearDraft();
    const target = suite ?? CATALOGUE[0];
    setState({
      restored: false,
      draft: {
        quoteId: generateQuoteId(),
        createdAt: new Date().toISOString(),
        customization: createDefaultCustomization(target, 100),
        customer: { ...EMPTY_CUSTOMER },
      },
    });
  }, []);

  const regenerateQuoteId = useCallback(() => {
    setState((prev) => ({
      ...prev,
      draft: {
        ...prev.draft,
        quoteId: generateQuoteId(),
        createdAt: new Date().toISOString(),
      },
    }));
  }, []);

  const value = useMemo<QuoteContextValue>(
    () => ({
      quoteId: draft.quoteId,
      selectedSuite,
      customization: draft.customization,
      customer: draft.customer,
      hasSavedDraft: restored,
      selectSuite,
      updateCustomization,
      updateCustomer,
      resetDraft,
      regenerateQuoteId,
    }),
    [draft, selectedSuite, restored, selectSuite, updateCustomization, updateCustomer, resetDraft, regenerateQuoteId]
  );

  return <QuoteContext.Provider value={value}>{children}</QuoteContext.Provider>;
}

export function useQuote() {
  const ctx = useContext(QuoteContext);
  if (!ctx) {
    throw new Error('useQuote must be used within QuoteProvider');
  }
  return ctx;
}
