import React, { createContext, useContext, useState, useCallback } from "react";

const PaymentContext = createContext();

export const usePayment = () => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error("usePayment must be used within a PaymentProvider");
  }
  return context;
};

export const PaymentProvider = ({ children }) => {
  const [currentService, setCurrentService] = useState(null);
  const [paymentFlow, setPaymentFlow] = useState({
    step: "service", // service -> ocr -> confirmation -> completed
    serviceData: null,
    ocrData: null,
    paymentData: null,
  });

  const startPaymentFlow = useCallback((service) => {
    setCurrentService(service);
    setPaymentFlow({
      step: "service",
      serviceData: service,
      ocrData: null,
      paymentData: null,
    });
  }, []);

  const updatePaymentStep = useCallback((step, data = null) => {
    setPaymentFlow((prev) => ({
      ...prev,
      step,
      ...(data && { [`${step}Data`]: data }),
    }));
  }, []);

  const completeOCR = useCallback((ocrResult) => {
    setPaymentFlow((prev) => ({
      ...prev,
      step: "confirmation",
      ocrData: ocrResult,
    }));
  }, []);

  const confirmPayment = useCallback((paymentDetails) => {
    setPaymentFlow((prev) => ({
      ...prev,
      step: "completed",
      paymentData: paymentDetails,
    }));
  }, []);

  const resetPaymentFlow = useCallback(() => {
    setCurrentService(null);
    setPaymentFlow({
      step: "service",
      serviceData: null,
      ocrData: null,
      paymentData: null,
    });
  }, []);

  const value = {
    currentService,
    paymentFlow,
    startPaymentFlow,
    updatePaymentStep,
    completeOCR,
    confirmPayment,
    resetPaymentFlow,
  };

  return (
    <PaymentContext.Provider value={value}>{children}</PaymentContext.Provider>
  );
};

export default PaymentContext;
