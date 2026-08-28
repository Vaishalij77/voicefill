import React from 'react';
import { SubmissionSuccess } from '../components/SubmissionSuccess';
import { useFormState } from '../context/FormContext';

export const SubmittedPage: React.FC<{ onNavigate: (route: string) => void }> = ({ onNavigate }) => {
  const { resetForm } = useFormState();

  const handleStartNew = () => {
    resetForm();
    onNavigate('/form');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <SubmissionSuccess onStartNew={handleStartNew} />
    </div>
  );
};
