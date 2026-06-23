import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import ChooseHorse from "../ChooseHorse/ChooseHorse";
import ChoosePreference from "../ChoosePreference/ChoosePreference";
import PersonalInfo from "../PersonalInfo/PersonalInfo";
import {
  setStep1Data,
  setStep2Data,
  setStep3Data,
} from "../../redux/actions/formSlice";
import Toast from "../Toast/Toast";
import ErrorToast from "../Toast/ErrorToast";

const BACKEND_URL = "http://localhost:5000";

const Form = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [toastMessage, setToastMessage] = useState("");
  const [errorToastMessage, setErrorToastMessage] = useState("");
  const [showToast, setShowToast] = useState(false);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const dispatch = useDispatch();

  const step1Data = useSelector((state) => state.form?.step1Data || {});
  const step2Data = useSelector((state) => state.form?.step2Data || {});
  const step3Data = useSelector((state) => state.form?.step3Data || {});

  useEffect(() => {
    const storedStep = localStorage.getItem("currentStep");
    if (storedStep) setCurrentStep(Number(storedStep));

    const storedStep1Data = localStorage.getItem("step1Data");
    if (storedStep1Data) dispatch(setStep1Data(JSON.parse(storedStep1Data)));

    const storedStep2Data = localStorage.getItem("step2Data");
    if (storedStep2Data) dispatch(setStep2Data(JSON.parse(storedStep2Data)));

    const storedStep3Data = localStorage.getItem("step3Data");
    if (storedStep3Data) dispatch(setStep3Data(JSON.parse(storedStep3Data)));
  }, [dispatch]);

  useEffect(() => {
    localStorage.setItem("currentStep", currentStep);
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep === 1) {
      if (!step1Data.horse) {
        setErrorToastMessage("Please select a horse to proceed.");
        setShowErrorToast(true);
        setTimeout(() => setShowErrorToast(false), 5000);
        return;
      }
      localStorage.setItem("step1Data", JSON.stringify(step1Data));
    } else if (currentStep === 2) {
      if (!step2Data.date || !step2Data.time || !step2Data.location) {
        setErrorToastMessage("Please fill all the fields to proceed.");
        setShowErrorToast(true);
        setTimeout(() => setShowErrorToast(false), 5000);
        return;
      }
      localStorage.setItem("step2Data", JSON.stringify(step2Data));
    }
    setCurrentStep((prevStep) => Math.min(prevStep + 1, 3));
  };

  const handleBack = () =>
    setCurrentStep((prevStep) => Math.max(prevStep - 1, 1));

  const handleReset = () => {
    dispatch(setStep1Data({ horse: "" }));
    dispatch(setStep2Data({ date: "", time: "", location: "" }));
    dispatch(setStep3Data({ name: "", email: "", phone: "" }));
    localStorage.removeItem("step1Data");
    localStorage.removeItem("step2Data");
    localStorage.removeItem("step3Data");
    localStorage.setItem("currentStep", 1);
    setCurrentStep(1);
  };

  const handleFinish = async () => {
    // Validate step 3
    if (!step3Data.name || !step3Data.email || !step3Data.phone) {
      setErrorToastMessage("Please fill in your name, email, and phone number.");
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${BACKEND_URL}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          horse: step1Data?.horse,
          date: step2Data?.date,
          time: step2Data?.time,
          location: step2Data?.location,
          name: step3Data?.name,
          email: step3Data?.email,
          phone: step3Data?.phone,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        const formattedDate = new Date(step2Data?.date).toLocaleDateString(
          "en-PK",
          { day: "2-digit", month: "short", year: "numeric" }
        );
        setToastMessage(
          `🎉 Booking confirmed! Your ${step1Data?.horse} ride is booked for ${step2Data?.time} on ${formattedDate} at ${step2Data?.location}.`
        );
        setShowToast(true);
        setTimeout(() => setShowToast(false), 10000);
        handleReset();
      } else {
        setErrorToastMessage(data.error || "Booking failed. Please try again.");
        setShowErrorToast(true);
        setTimeout(() => setShowErrorToast(false), 5000);
      }
    } catch (err) {
      console.error("Booking error:", err);
      setErrorToastMessage(
        "Could not connect to server. Please ensure the backend is running."
      );
      setShowErrorToast(true);
      setTimeout(() => setShowErrorToast(false), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center px-6 py-4 bg-white">
      <div>
        <ul className="relative flex flex-row gap-x-2">
          {[1, 2, 3].map((step) => (
            <li
              key={step}
              className={`flex items-center gap-x-2 shrink basis-0 flex-1 group ${
                currentStep >= step ? "hs-stepper-success" : ""
              }`}
            >
              <span className="min-w-7 min-h-7 group inline-flex items-center text-xs align-middle">
                <span
                  className={`size-7 flex justify-center items-center flex-shrink-0 bg-gray-100 font-medium text-gray-800 rounded-full ${
                    currentStep === step ? "bg-primary text-white" : ""
                  }`}
                >
                  {step}
                </span>
                <span className="ms-2 text-sm font-medium text-gray-800">
                  Step {step}
                </span>
              </span>
              {step < 3 && (
                <div
                  className={`w-full h-px flex-1 bg-gray-200 group-last:hidden ${
                    currentStep - 1 >= step ? "bg-primary" : ""
                  }`}
                ></div>
              )}
            </li>
          ))}
        </ul>

        <div className="mt-5 sm:mt-8">
          <div style={{ display: currentStep === 1 ? "block" : "none" }}>
            <ChooseHorse />
          </div>

          <div style={{ display: currentStep === 2 ? "block" : "none" }}>
            <ChoosePreference />
          </div>

          <div style={{ display: currentStep === 3 ? "block" : "none" }}>
            <PersonalInfo />
          </div>

          <div className="mt-10 flex justify-between items-center gap-x-2">
            {currentStep === 1 && (
              <>
                <div></div>
                <button
                  type="button"
                  className="py-2 px-3 ml-auto inline-flex items-center gap-x-1 text-sm font-semibold rounded-lg border border-transparent bg-primary text-white hover:bg-primary-dark disabled:opacity-50 disabled:pointer-events-none"
                  onClick={handleNext}
                >
                  Next
                  <svg className="flex-shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6"></path>
                  </svg>
                </button>
              </>
            )}
            {currentStep === 2 && (
              <>
                <button
                  type="button"
                  className="py-2 px-3 mr-auto inline-flex items-center gap-x-1 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
                  onClick={handleBack}
                >
                  <svg className="flex-shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6"></path>
                  </svg>
                  Back
                </button>
                <button
                  type="button"
                  className="py-2 px-3 ml-auto inline-flex items-center gap-x-1 text-sm font-semibold rounded-lg border border-transparent bg-primary text-white hover:bg-primary-dark disabled:opacity-50 disabled:pointer-events-none"
                  onClick={handleNext}
                >
                  Next
                  <svg className="flex-shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m9 18 6-6-6-6"></path>
                  </svg>
                </button>
              </>
            )}
            {currentStep === 3 && (
              <>
                <button
                  type="button"
                  className="py-2 px-3 mr-auto inline-flex items-center gap-x-1 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-lg hover:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none"
                  onClick={handleBack}
                >
                  <svg className="flex-shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m15 18-6-6 6-6"></path>
                  </svg>
                  Back
                </button>
                <button
                  type="button"
                  className="py-2 px-3 ml-2 inline-flex items-center gap-x-1 text-sm font-semibold rounded-lg border border-transparent bg-primary text-white hover:bg-primary-dark disabled:opacity-50 disabled:pointer-events-none"
                  onClick={handleFinish}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Submitting..." : "Submit"}
                </button>
                <button
                  type="reset"
                  className="py-2 px-3 ml-2 inline-flex items-center gap-x-1 text-sm font-semibold rounded-lg border border-transparent bg-primary text-white hover:bg-primary-dark disabled:opacity-50 disabled:pointer-events-none"
                  onClick={handleReset}
                >
                  Reset
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {showErrorToast && <ErrorToast message={errorToastMessage} />}
      {showToast && <Toast message={toastMessage} />}
    </div>
  );
};

export default Form;
