import React from 'react';

interface PasswordStrengthChecklistProps {
  password: string;
}

// Regex: ^A-Z(?=.*\d)(?=.*[!@#\$%\^&*]).{7,}$


export const PasswordStrengthChecklist: React.FC<PasswordStrengthChecklistProps> = ({ password }) => {
  const lengthValid = password.length >= 8; // overall length >=8 (as per spec)
  const uppercaseValid = /^[A-Z]/.test(password);
  const numberValid = /\d/.test(password);
  const specialValid = /[!@#\$%\^&*]/.test(password);

  const getClass = (cond: boolean) => (cond ? 'text-green-500' : 'text-red-500');

  return (
    <div className="mt-2 space-y-1 text-sm">
      <p className={getClass(lengthValid)}>Mínimo 8 caracteres</p>
      <p className={getClass(uppercaseValid)}>Começa com letra maiúscula</p>
      <p className={getClass(numberValid)}>Contém ao menos um número</p>
      <p className={getClass(specialValid)}>Contém caractere especial (!@#$%^&*)</p>
    </div>
  );
};
